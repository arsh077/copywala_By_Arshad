import React from "react";
import { Sparkles, Download, Code2, PlayCircle, BookOpen, History, Settings2, ShieldCheck, CheckCircle2 } from "lucide-react";
import { ExtensionSettings } from "../types";

interface HeaderProps {
  activeTab: "playground" | "code" | "guide" | "history" | "security";
  setActiveTab: (tab: "playground" | "code" | "guide" | "history" | "security") => void;
  settings: ExtensionSettings;
  setSettings: React.Dispatch<React.SetStateAction<ExtensionSettings>>;
  onDownloadZip: () => void;
  isDownloading: boolean;
  extractionCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  settings,
  setSettings,
  onDownloadZip,
  isDownloading,
  extractionCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 p-0.5 shadow-sm shadow-indigo-500/20 flex items-center justify-center text-white font-black text-lg">
            ✨
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">COPY WALA BY ARSHAD</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md">
                Manifest V3
              </span>
            </div>
            <p className="text-xs text-slate-500 font-normal">Smart Text Extractor & Chrome Extension Studio</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab("playground")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "playground"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white"
            }`}
          >
            <PlayCircle className="w-4 h-4" />
            <span>Web Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab("code")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "code"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white"
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Extension Code</span>
          </button>

          <button
            onClick={() => setActiveTab("guide")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "guide"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Installation</span>
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "history"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white"
            }`}
          >
            <History className="w-4 h-4" />
            <span>History ({extractionCount})</span>
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "security"
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Security & Audit</span>
          </button>
        </nav>

        {/* Right Actions: Switch Toggle & Download Extension ZIP */}
        <div className="flex items-center gap-3">
          {/* Quick Toggle Status */}
          <button
            onClick={() => setSettings((prev) => ({ ...prev, enabled: !prev.enabled }))}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
              settings.enabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
            title="Toggle Extension Status"
          >
            <span className={`w-2 h-2 rounded-full ${settings.enabled ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
            <span>{settings.enabled ? "Extension ACTIVE" : "Extension OFF"}</span>
          </button>

          {/* Download Extension ZIP */}
          <button
            onClick={onDownloadZip}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm border border-slate-800 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? "Bundling ZIP..." : "Download Extension (.zip)"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

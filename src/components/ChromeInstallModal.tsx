import React, { useState } from "react";
import { Chrome, Download, CheckCircle2, ArrowRight, X, Copy, ExternalLink, ShieldCheck, Sparkles, Monitor, Layers } from "lucide-react";

interface ChromeInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export const ChromeInstallModal: React.FC<ChromeInstallModalProps> = ({
  isOpen,
  onClose,
  onDownloadZip,
  isDownloading,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  if (!isOpen) return null;

  const handleCopyChromeUrl = () => {
    navigator.clipboard.writeText("chrome://extensions");
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 relative text-slate-800 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-4 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-0.5 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 text-2xl shrink-0">
            ✨
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Add COPY WALA to Chrome
              </h2>
              <span className="px-2.5 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-800 rounded-full flex items-center gap-1 border border-emerald-200">
                <ShieldCheck className="w-3 h-3" /> Manifest V3 Ready
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Enable smart screen area extraction & unblock copy protection in Google Chrome in under 60 seconds.
            </p>
          </div>
        </div>

        {/* Step 1: Direct Download Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-indigo-600/15">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 font-bold text-sm text-indigo-100">
              <Sparkles className="w-4 h-4 text-amber-300" /> Step 1: Get Extension Package
            </div>
            <p className="text-xs text-indigo-200 max-w-sm">
              Download the official extension bundle containing background service workers, vision OCR, & popup UI.
            </p>
          </div>

          <button
            onClick={onDownloadZip}
            disabled={isDownloading}
            className="w-full sm:w-auto px-5 py-3 bg-white text-indigo-700 hover:bg-indigo-50 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all shrink-0 active:scale-95 disabled:opacity-75"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? "Generating Bundle..." : "Download Extension (.zip)"}</span>
          </button>
        </div>

        {/* Interactive Steps List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Quick 3-Step Installation Guide
          </h3>

          {/* Step Cards */}
          <div className="space-y-2.5">
            {/* Step 1 */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </div>
              <div className="flex-1 space-y-1">
                <div className="font-bold text-sm text-slate-900">Unzip Downloaded Archive</div>
                <p className="text-xs text-slate-600">
                  Extract <code className="bg-white border px-1.5 py-0.5 rounded font-mono text-indigo-600">CopyAI-Extension-v1.1.zip</code> into a local folder on your computer.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </div>
              <div className="flex-1 space-y-2">
                <div className="font-bold text-sm text-slate-900">Open Chrome Extensions & Turn ON Developer Mode</div>
                <p className="text-xs text-slate-600">
                  Open a new tab in Chrome, enter <code className="bg-white border px-1.5 py-0.5 rounded font-mono text-indigo-600">chrome://extensions/</code> and enable the <b>Developer mode</b> toggle in the top-right corner.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={handleCopyChromeUrl}
                    className="px-3 py-1.5 bg-white border border-slate-300 hover:border-indigo-400 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
                  >
                    <Copy className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{copiedUrl ? "Copied 'chrome://extensions'!" : "Copy 'chrome://extensions'"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                3
              </div>
              <div className="flex-1 space-y-1">
                <div className="font-bold text-sm text-slate-900">Click "Load Unpacked" & Select Folder</div>
                <p className="text-xs text-slate-600">
                  Click the <b>"Load unpacked"</b> button in Chrome's extension page, select your unzipped extension directory, and COPY WALA is instantly active!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlight Banner */}
        <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center gap-3 text-xs text-indigo-900">
          <Monitor className="w-5 h-5 text-indigo-600 shrink-0" />
          <div>
            <span className="font-bold text-indigo-950">Screen Vision Reader Enabled:</span> Once installed, click the extension icon or press <kbd className="bg-white border border-indigo-200 px-1 rounded font-mono text-[10px]">Alt+C</kbd> to draw a box around any screen area to read and extract text instantly!
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-medium">
            <Chrome className="w-4 h-4 text-slate-400" />
            <span>Compatible with Google Chrome, Edge, Brave, Arc & Vivaldi</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
          >
            Got it, Close
          </button>
        </div>
      </div>
    </div>
  );
};

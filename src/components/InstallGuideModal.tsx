import React from "react";
import { Download, FolderCheck, Chrome, ToggleRight, CheckCircle2, ArrowRight } from "lucide-react";

interface InstallGuideModalProps {
  onDownloadZip: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ onDownloadZip }) => {
  const steps = [
    {
      step: 1,
      title: "Download Extension ZIP Archive",
      desc: "Click the Download button to receive the full 'CopyAI-Extension.zip' bundle containing manifest.json, popup files, content script, and background worker.",
      icon: Download,
    },
    {
      step: 2,
      title: "Unzip the Downloaded Folder",
      desc: "Extract 'CopyAI-Extension.zip' into a regular folder on your desktop or directory.",
      icon: FolderCheck,
    },
    {
      step: 3,
      title: "Open chrome://extensions in Chrome",
      desc: "In Google Chrome or any Chromium browser (Edge, Brave, Arc), open a new tab and go to 'chrome://extensions/'",
      icon: Chrome,
    },
    {
      step: 4,
      title: "Enable Developer Mode",
      desc: "In the top-right corner of the Extensions page, switch the 'Developer mode' toggle switch to ON.",
      icon: ToggleRight,
    },
    {
      step: 5,
      title: "Click 'Load Unpacked'",
      desc: "Click the 'Load unpacked' button on the top toolbar and select your unzipped 'CopyAI-Extension' directory.",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-4xl mx-auto space-y-6 text-slate-800">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🚀</span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Installation & Chrome Setup Guide</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Follow these 5 simple steps to install CopyAI into your Google Chrome browser in 60 seconds!
          </p>
        </div>

        <button
          onClick={onDownloadZip}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition-all shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download CopyAI Extension (.zip)</span>
        </button>
      </div>

      {/* Steps List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.step}
              className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3 relative hover:border-slate-300 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 font-extrabold flex items-center justify-center text-xs">
                  0{s.step}
                </div>
                <Icon className="w-5 h-5 text-slate-400" />
              </div>

              <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Chrome Command Banner */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="text-lg">💡</span>
          <div>
            <div className="font-semibold text-slate-900">Pro-tip: Keyboard Shortcut</div>
            <div className="text-slate-600">Use <code className="bg-slate-200/80 px-1.5 py-0.5 rounded text-indigo-700 font-mono font-semibold">Alt + C</code> on any webpage to trigger instant text extraction.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

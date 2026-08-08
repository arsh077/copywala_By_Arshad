import React from "react";
import { Sparkles, Crop, Settings, Check, Power, ShieldAlert, ShieldCheck, Zap, Target, Eye, Monitor } from "lucide-react";
import { ExtensionSettings } from "../types";

interface ExtensionSimulatorPopupProps {
  settings: ExtensionSettings;
  setSettings: React.Dispatch<React.SetStateAction<ExtensionSettings>>;
  extractionCount: number;
  onTriggerSelectionExtract: () => void;
  onTriggerAreaSelect: () => void;
  onTriggerSnippingTool: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const ExtensionSimulatorPopup: React.FC<ExtensionSimulatorPopupProps> = ({
  settings,
  setSettings,
  extractionCount,
  onTriggerSelectionExtract,
  onTriggerAreaSelect,
  onTriggerSnippingTool,
  isOpen,
  setIsOpen,
}) => {
  return (
    <div className="relative">
      {/* Extension Icon Trigger Button in Web Bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
          isOpen
            ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
            : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70"
        }`}
      >
        <span className="text-base">✨</span>
        <span>CopyAI Extension Popup</span>
      </button>

      {/* Floating Chrome Extension Popup Window Simulation */}
      {isOpen && (
        <div className="absolute right-0 top-10 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200 text-slate-800">
          {/* Extension Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
                ✨
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-tight">COPY WALA BY ARSHAD</h3>
                <span className="text-[10px] text-slate-500 font-medium">v1.2 Smart Extractor</span>
              </div>
            </div>

            {/* Master Power Toggle */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, enabled: e.target.checked }))
                }
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          {/* Status Banner */}
          <div
            className={`my-3 p-3 rounded-xl border transition-all ${
              settings.enabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.enabled ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                }`}
              />
              <span>{settings.enabled ? "Active & Listening on Page" : "CopyAI Extension Disabled"}</span>
            </div>
            <p className="text-[11px] text-slate-600 mt-1 leading-snug font-normal">
              {settings.enabled
                ? "Hover text or draw a box over any screen area to read and copy text instantly."
                : "Turn on the switch to start capturing uncopyable text."}
            </p>
          </div>

          {/* Settings Grid */}
          <div className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            {/* Screen Vision Area Reader */}
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-indigo-600" /> Screen Vision Reader
                </div>
                <div className="text-[10px] text-slate-500">See & read screen in boxed area</div>
              </div>
              <input
                type="checkbox"
                checked={settings.screenVisionEnabled}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, screenVisionEnabled: e.target.checked }))
                }
                className="w-4 h-4 rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>

            {/* Auto Copy */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div>
                <div className="font-semibold text-slate-800">Auto-Copy to Clipboard</div>
                <div className="text-[10px] text-slate-500">Instant clipboard sync on extract</div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoCopy}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, autoCopy: e.target.checked }))
                }
                className="w-4 h-4 rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>

            {/* Unblock Protection */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div>
                <div className="font-semibold text-slate-800">Bypass Copy Protection</div>
                <div className="text-[10px] text-slate-500">Unblock user-select: none sites</div>
              </div>
              <input
                type="checkbox"
                checked={settings.unblockCopyProtection}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    unblockCopyProtection: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>

            {/* Trigger Mode */}
            <div className="pt-2 border-t border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Trigger Mode
              </label>
              <select
                value={settings.showFloatingButton}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    showFloatingButton: e.target.value as any,
                  }))
                }
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                <option value="both">Hover & Selection</option>
                <option value="hover">Hover Only</option>
                <option value="selection">Selection Only</option>
                <option value="never">Hotkey Only (Alt+C)</option>
              </select>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="mt-3 space-y-2">
            <button
              onClick={() => {
                onTriggerAreaSelect();
                setIsOpen(false);
              }}
              className="w-full py-2 px-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>👁️ See Screen Area (Read Box)</span>
            </button>

            <button
              onClick={() => {
                onTriggerSelectionExtract();
                setIsOpen(false);
              }}
              className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>✨ Extract Highlighted Text</span>
            </button>

            <button
              onClick={() => {
                onTriggerSnippingTool();
                setIsOpen(false);
              }}
              className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-200 transition-all"
            >
              <Crop className="w-3.5 h-3.5" />
              <span>📸 Gemini Vision OCR</span>
            </button>
          </div>

          {/* Footer Stats */}
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <div>
              Total Extractions: <span className="font-bold text-indigo-600">{extractionCount}</span>
            </div>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500 flex items-center gap-1 font-medium">
              <Zap className="w-3 h-3 text-amber-500" /> Hotkey: Alt+C
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

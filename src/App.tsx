import React, { useState } from "react";
import JSZip from "jszip";
import { Header } from "./components/Header";
import { Playground } from "./components/Playground";
import { CodeViewer } from "./components/CodeViewer";
import { InstallGuideModal } from "./components/InstallGuideModal";
import { HistoryDrawer } from "./components/HistoryDrawer";
import { AIAssistantModal } from "./components/AIAssistantModal";
import { SecurityAudit } from "./components/SecurityAudit";
import { ChromeInstallModal } from "./components/ChromeInstallModal";
import { ExtensionSettings, ExtractedSnippet } from "./types";
import { extensionFiles } from "./data/extensionSource";

export default function App() {
  const [activeTab, setActiveTab] = useState<"playground" | "code" | "guide" | "history" | "security">("playground");
  const [settings, setSettings] = useState<ExtensionSettings>({
    enabled: true,
    autoCopy: true,
    ocrEnabled: true,
    aiMode: "smart",
    targetLanguage: "Spanish",
    theme: "dark",
    showFloatingButton: "both",
    hotkey: "Alt+C",
    shortcutEnabled: true,
    unblockCopyProtection: true,
    soundEnabled: true,
    screenVisionEnabled: true,
  });

  const [history, setHistory] = useState<ExtractedSnippet[]>([]);
  const [aiModalText, setAiModalText] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [isChromeInstallOpen, setIsChromeInstallOpen] = useState(false);

  // Add snippet to extraction history log
  const handleExtractSuccess = (text: string, type: "hover" | "selection" | "ocr" | "table" | "screen-area") => {
    if (!text || text.trim().length === 0) return;

    const newSnippet: ExtractedSnippet = {
      id: "snip_" + Date.now(),
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      type,
    };

    setHistory((prev) => [newSnippet, ...prev]);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Generate downloadable Chrome Extension ZIP archive
  const handleDownloadZip = async () => {
    try {
      setIsDownloadingZip(true);
      const zip = new JSZip();

      // Folder structure inside zip
      const folder = zip.folder("CopyAI-Extension");
      if (!folder) throw new Error("Failed to create zip folder");

      // Add all extension text files
      extensionFiles.forEach((file) => {
        folder.file(file.path, file.code);
      });

      // Generate icon PNG files (16x16, 48x48, 128x128) using canvas
      const sizes = [16, 48, 128];
      for (const size of sizes) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          // Draw gradient icon background
          const gradient = ctx.createLinearGradient(0, 0, size, size);
          gradient.addColorStop(0, "#3b82f6");
          gradient.addColorStop(1, "#8b5cf6");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(0, 0, size, size, size * 0.25);
          ctx.fill();

          // Draw "✨" symbol
          ctx.fillStyle = "#ffffff";
          ctx.font = `bold ${Math.round(size * 0.55)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("✨", size / 2, size / 2);

          const base64Png = canvas.toDataURL("image/png").split(",")[1];
          folder.file(`icons/icon${size}.png`, base64Png, { base64: true });
        }
      }

      // Generate blob & download trigger
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "CopyAI-Extension-v1.2.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate ZIP:", err);
      alert("Failed to package extension ZIP file.");
    } finally {
      setIsDownloadingZip(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Top Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        setSettings={setSettings}
        onDownloadZip={handleDownloadZip}
        isDownloading={isDownloadingZip}
        extractionCount={history.length}
        onOpenChromeInstall={() => setIsChromeInstallOpen(true)}
      />

      {/* Main Container View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        {activeTab === "playground" && (
          <Playground
            settings={settings}
            setSettings={setSettings}
            extractionCount={history.length}
            onExtractSuccess={handleExtractSuccess}
            onOpenAiAssistant={(text) => setAiModalText(text)}
            onOpenChromeInstall={() => setIsChromeInstallOpen(true)}
          />
        )}

        {activeTab === "code" && (
          <CodeViewer onDownloadZip={handleDownloadZip} isDownloading={isDownloadingZip} />
        )}

        {activeTab === "guide" && (
          <InstallGuideModal onDownloadZip={handleDownloadZip} />
        )}

        {activeTab === "history" && (
          <HistoryDrawer
            history={history}
            onClearHistory={() => setHistory([])}
            onOpenAiAssistant={(text) => setAiModalText(text)}
            onCopyText={handleCopyText}
          />
        )}

        {activeTab === "security" && <SecurityAudit />}
      </main>

      {/* Chrome Quick Installer Modal */}
      <ChromeInstallModal
        isOpen={isChromeInstallOpen}
        onClose={() => setIsChromeInstallOpen(false)}
        onDownloadZip={handleDownloadZip}
        isDownloading={isDownloadingZip}
      />

      {/* Gemini AI Assistant Drawer Modal */}
      {aiModalText && (
        <AIAssistantModal
          extractedText={aiModalText}
          isOpen={!!aiModalText}
          onClose={() => setAiModalText(null)}
          onCopyText={handleCopyText}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <span className="font-medium text-slate-600">✨ COPY WALA BY ARSHAD — Smart Text Extractor & Chrome Extension Studio</span>
          <span className="text-slate-400">Manifest V3 • Screen Area Vision Engine • Gemini AI</span>
        </div>
      </footer>
    </div>
  );
}

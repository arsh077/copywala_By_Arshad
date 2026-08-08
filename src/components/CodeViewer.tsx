import React, { useState } from "react";
import { extensionFiles } from "../data/extensionSource";
import { ExtensionFile } from "../types";
import { FileCode, Copy, Check, Download, Search, Folder, ChevronRight, Sparkles } from "lucide-react";

interface CodeViewerProps {
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ onDownloadZip, isDownloading }) => {
  const [selectedFile, setSelectedFile] = useState<ExtensionFile>(extensionFiles[0]);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFiles = extensionFiles.filter((f) =>
    f.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row min-h-[600px]">
      {/* File Explorer Sidebar */}
      <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Folder className="w-4 h-4 text-indigo-600" />
            <span>Extension Files</span>
          </div>
          <span className="text-[10px] bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded-full font-mono font-semibold">
            {extensionFiles.length} files
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Filter files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* File List */}
        <div className="space-y-1 overflow-y-auto flex-1">
          {filteredFiles.map((file) => (
            <button
              key={file.path}
              onClick={() => setSelectedFile(file)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all ${
                selectedFile.path === file.path
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{file.path}</span>
              </div>
              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>

        {/* Download Button */}
        <button
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-50 mt-auto"
        >
          <Download className="w-4 h-4" />
          <span>{isDownloading ? "Bundling ZIP..." : "Download .ZIP Archive"}</span>
        </button>
      </div>

      {/* Code Editor Body */}
      <div className="flex-1 flex flex-col bg-slate-950">
        {/* Editor Top Bar */}
        <div className="px-6 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-indigo-400 font-bold">{selectedFile.path}</span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400 font-normal">{selectedFile.description}</span>
          </div>

          <button
            onClick={handleCopyCode}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border border-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied Code</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content View */}
        <div className="p-6 overflow-auto font-mono text-xs text-slate-200 leading-relaxed bg-slate-950 flex-1 max-h-[600px]">
          <pre className="whitespace-pre">
            {selectedFile.code.split("\n").map((line, idx) => (
              <div key={idx} className="table-row hover:bg-slate-900/80 transition-colors">
                <span className="table-cell pr-4 text-right select-none text-slate-600 text-[11px] w-10">
                  {idx + 1}
                </span>
                <span className="table-cell text-slate-300">{line}</span>
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
};

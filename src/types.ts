export interface ExtensionSettings {
  enabled: boolean;
  autoCopy: boolean;
  ocrEnabled: boolean;
  aiMode: "fast" | "smart" | "vision";
  targetLanguage: string;
  theme: "dark" | "light" | "system";
  showFloatingButton: "hover" | "selection" | "both" | "never";
  hotkey: string;
  shortcutEnabled: boolean;
  unblockCopyProtection: boolean;
  soundEnabled: boolean;
  screenVisionEnabled: boolean;
}

export interface ExtractedSnippet {
  id: string;
  text: string;
  timestamp: string;
  sourceUrl?: string;
  sourceTitle?: string;
  type: "hover" | "selection" | "ocr" | "table" | "screen-area";
  aiSummary?: string;
  aiTranslation?: string;
}

export interface SamplePage {
  id: string;
  title: string;
  badge: string;
  description: string;
  isProtected?: boolean;
  hasImages?: boolean;
  hasTables?: boolean;
  contentHtml: string;
}

export interface ExtensionFile {
  path: string;
  filename: string;
  language: string;
  description: string;
  code: string;
}

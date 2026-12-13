export type NoteColor =
  | "default"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink";

export type SortOption =
  | "newest"
  | "oldest"
  | "alphabetical"
  | "recently_edited"
  | "manual";

export type Theme = "light" | "dark" | "system";
export type FontFamily = "inter" | "system" | "mono";
export type SaveStatus = "idle" | "saving" | "saved";

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  color: NoteColor;
  favorite: boolean;
  pinned: boolean;
  createdAt: number;
  modifiedAt: number;
  deletedAt: number | null;
  order: number;
  plainText: string;
}

export interface NoteSnapshot {
  id: string;
  noteId: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface HistoryPreview {
  snapshotId: string;
  noteId: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface Template {
  id: string;
  name: string;
  content: string;
  isBuiltIn: boolean;
}

export interface AppSettings {
  id: "settings";
  theme: Theme;
  sidebarCollapsed: boolean;
  historyPanelCollapsed: boolean;
  focusMode: boolean;
  sortBy: SortOption;
  fontFamily: FontFamily;
  fontSize: number;
  lineHeight: number;
  editorWidth: number;
  wordWrap: boolean;
  accentColor: string;
  openTabs: string[];
  activeTabId: string | null;
  closedTabs: string[];
  customTemplates: Template[];
  showLineNumbers: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  id: "settings",
  theme: "system",
  sidebarCollapsed: false,
  historyPanelCollapsed: false,
  focusMode: false,
  sortBy: "recently_edited",
  fontFamily: "inter",
  fontSize: 16,
  lineHeight: 1.7,
  editorWidth: 720,
  wordWrap: true,
  accentColor: "#6366f1",
  openTabs: [],
  activeTabId: null,
  closedTabs: [],
  customTemplates: [],
  showLineNumbers: false,
};

export const NOTE_COLORS: Record<NoteColor, string> = {
  default: "transparent",
  red: "#ef4444",
  orange: "#f97316",
  yellow: "#eab308",
  green: "#22c55e",
  blue: "#3b82f6",
  purple: "#a855f7",
  pink: "#ec4899",
};

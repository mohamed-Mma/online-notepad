import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import {
  initDatabase,
  getActiveNotes,
  getTrashedNotes,
  saveNote,
  deleteNotePermanently,
  getSettings,
  saveSettings,
  getAllNotes,
  clearSnapshots,
  clearAllSnapshots,
  recoverStorageIfNeeded,
  restoreNotesFromBackup,
} from "@/lib/db";
import {
  createNote,
  duplicateNote,
  sortNotes,
  extractTitleFromContent,
  stripHtml,
} from "@/lib/note-utils";
import { createSnapshot, maybeSnapshot, readAutoBackupNotes, resetSnapshotTracking, startAutoBackup, writeAutoBackup } from "@/lib/backup";
import { importFile } from "@/lib/import";
import type {
  AppSettings,
  Note,
  SaveStatus,
  SortOption,
  Template,
  Theme,
  HistoryPreview,
  NoteSnapshot,
} from "@/types";
import { DEFAULT_SETTINGS } from "@/types";
import { format } from "date-fns";

type SidebarView = "notes" | "favorites" | "recent" | "trash" | "calendar" | "stats";

interface AppState {
  initialized: boolean;
  notes: Note[];
  trashedNotes: Note[];
  settings: AppSettings;
  saveStatus: SaveStatus;
  sidebarView: SidebarView;
  searchQuery: string;
  selectedNoteIds: Set<string>;
  commandPaletteOpen: boolean;
  searchOpen: boolean;
  settingsOpen: boolean;
  historyOpen: boolean;
  templatesOpen: boolean;
  markdownShortcutsOpen: boolean;
  importOpen: boolean;
  dirtyTabs: Set<string>;
  unsavedContent: Map<string, { title: string; content: string }>;
  historyPreview: HistoryPreview | null;

  init: () => Promise<void>;
  loadNotes: () => Promise<void>;
  createNewNote: (template?: Template) => Promise<Note>;
  createDailyNote: () => Promise<Note>;
  updateNote: (id: string, updates: Partial<Note>, immediate?: boolean) => Promise<void>;
  saveNoteContent: (id: string, title: string, content: string) => Promise<void>;
  restoreNoteVersion: (id: string, title: string, content: string) => Promise<void>;
  clearNoteHistory: (id: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  permanentDelete: (id: string) => Promise<void>;
  emptyTrash: () => Promise<void>;
  duplicateNoteById: (id: string) => Promise<Note | null>;
  toggleFavorite: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  setNoteColor: (id: string, color: Note["color"]) => Promise<void>;
  reorderNotes: (noteIds: string[]) => Promise<void>;
  openTab: (id: string) => Promise<void>;
  closeTab: (id: string) => Promise<void>;
  setActiveTab: (id: string) => Promise<void>;
  restoreClosedTab: () => Promise<void>;
  reorderTabs: (tabIds: string[]) => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  setSidebarView: (view: SidebarView) => void;
  setSearchQuery: (q: string) => void;
  toggleSidebar: () => Promise<void>;
  toggleHistoryPanel: () => Promise<void>;
  toggleFocusMode: () => Promise<void>;
  setSortBy: (sort: SortOption) => Promise<void>;
  setTheme: (theme: Theme) => Promise<void>;
  importFiles: (files: FileList) => Promise<number>;
  addCustomTemplate: (name: string, content: string) => Promise<void>;
  toggleNoteSelection: (id: string) => void;
  clearSelection: () => void;
  selectAllNotes: () => void;
  deleteSelectedNotes: () => Promise<void>;
  forceSave: () => Promise<void>;
  setSaveStatus: (status: SaveStatus) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setHistoryOpen: (open: boolean) => void;
  setTemplatesOpen: (open: boolean) => void;
  setMarkdownShortcutsOpen: (open: boolean) => void;
  setImportOpen: (open: boolean) => void;
  previewHistorySnapshot: (snapshot: NoteSnapshot) => void;
  clearHistoryPreview: () => void;
  commitHistoryPreview: () => Promise<void>;
  getActiveNote: () => Note | undefined;
  getSortedNotes: () => Note[];
  getFavorites: () => Note[];
  getRecentlyEdited: () => Note[];
}

let saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  notes: [],
  trashedNotes: [],
  settings: {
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
  },
  saveStatus: "idle",
  sidebarView: "notes",
  searchQuery: "",
  selectedNoteIds: new Set(),
  commandPaletteOpen: false,
  searchOpen: false,
  settingsOpen: false,
  historyOpen: false,
  templatesOpen: false,
  markdownShortcutsOpen: false,
  importOpen: false,
  dirtyTabs: new Set(),
  unsavedContent: new Map(),
  historyPreview: null,

  init: async () => {
    await initDatabase();
    await recoverStorageIfNeeded();

    let settings = { ...DEFAULT_SETTINGS, ...(await getSettings()) };
    let notes = await getActiveNotes();
    let trashedNotes = await getTrashedNotes();

    if (notes.length === 0 && trashedNotes.length === 0) {
      const backupNotes = readAutoBackupNotes();
      if (backupNotes?.length) {
        await restoreNotesFromBackup(backupNotes);
        notes = await getActiveNotes();
        trashedNotes = await getTrashedNotes();
      }
    }

    startAutoBackup();

    if (notes.length === 0) {
      const welcome = createNote({
        title: "Welcome to Online Notepad",
        content:
          '<h1>Welcome to Online Notepad</h1><p>Your fast, keyboard-driven online notepad.</p><h2>Quick Start</h2><ul><li><strong>Cmd/Ctrl + N</strong> — New note</li><li><strong>Cmd/Ctrl + P</strong> — Command palette</li><li><strong>Cmd/Ctrl + F</strong> — Search</li><li><strong>Cmd/Ctrl + /</strong> — Markdown shortcuts</li></ul><p>Start typing to create your first note. Everything saves automatically.</p>',
        plainText:
          "Welcome to Online Notepad Your fast, keyboard-driven online notepad. Quick Start Cmd/Ctrl + N — New note",
      });
      await saveNote(welcome);
      notes.push(welcome);
      settings.openTabs = [welcome.id];
      settings.activeTabId = welcome.id;
      await saveSettings(settings);
    } else {
      const noteIds = new Set(notes.map((note) => note.id));
      const openTabs = settings.openTabs.filter((id) => noteIds.has(id));
      const activeTabId =
        settings.activeTabId && noteIds.has(settings.activeTabId)
          ? settings.activeTabId
          : openTabs[0] ?? [...notes].sort((a, b) => b.modifiedAt - a.modifiedAt)[0].id;

      const nextOpenTabs = openTabs.length > 0 ? openTabs : [activeTabId];
      if (
        settings.activeTabId !== activeTabId ||
        settings.openTabs.length !== nextOpenTabs.length ||
        settings.openTabs.some((id, index) => id !== nextOpenTabs[index])
      ) {
        settings = { ...settings, openTabs: nextOpenTabs, activeTabId };
        await saveSettings(settings);
      }
    }

    await writeAutoBackup();
    set({ initialized: true, notes, trashedNotes, settings });
  },

  loadNotes: async () => {
    const notes = await getActiveNotes();
    const trashedNotes = await getTrashedNotes();
    set({ notes, trashedNotes });
  },

  createNewNote: async (template) => {
    const note = createNote({
      title: "Untitled",
      content: template?.content ?? "",
      plainText: stripHtml(template?.content ?? ""),
    });
    await saveNote(note);
    const { notes, settings } = get();
    const newTabs = [...settings.openTabs, note.id];
    const newSettings = { ...settings, openTabs: newTabs, activeTabId: note.id };
    await saveSettings(newSettings);
    set({ notes: [note, ...notes], settings: newSettings });
    return note;
  },

  createDailyNote: async () => {
    const today = format(new Date(), "MMMM d, yyyy");
    const existing = get().notes.find(
      (n) => n.title === today && !n.deletedAt
    );
    if (existing) {
      await get().openTab(existing.id);
      return existing;
    }
    const note = createNote({
      title: today,
      content: `<h1>${today}</h1><p></p>`,
      plainText: today,
      tags: ["daily"],
    });
    await saveNote(note);
    const { notes, settings } = get();
    const newSettings = {
      ...settings,
      openTabs: [...settings.openTabs, note.id],
      activeTabId: note.id,
    };
    await saveSettings(newSettings);
    set({ notes: [note, ...notes], settings: newSettings });
    return note;
  },

  updateNote: async (id, updates, immediate = true) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    const updated = { ...note, ...updates, modifiedAt: Date.now() };
    if (immediate) {
      set({ saveStatus: "saving" });
      await saveNote(updated);
      set((s) => ({
        notes: s.notes.map((n) => (n.id === id ? updated : n)),
        saveStatus: "saved",
      }));
      setTimeout(() => {
        if (get().saveStatus === "saved") set({ saveStatus: "idle" });
      }, 2000);
    }
  },

  saveNoteContent: async (id, title, content) => {
    const plainText = stripHtml(content);
    const autoTitle =
      title === "Untitled" || !title.trim()
        ? extractTitleFromContent(content, plainText)
        : title;

    const note = get().notes.find((n) => n.id === id);
    if (!note) return;

    const updated = {
      ...note,
      title: autoTitle,
      content,
      plainText,
      modifiedAt: Date.now(),
    };

    set({ saveStatus: "saving" });
    const existing = saveTimers.get(id);
    if (existing) clearTimeout(existing);

    saveTimers.set(
      id,
      setTimeout(async () => {
        await saveNote(updated);
        await maybeSnapshot(id, autoTitle, content);
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? updated : n)),
          saveStatus: "saved",
          dirtyTabs: new Set([...s.dirtyTabs].filter((t) => t !== id)),
        }));
        setTimeout(() => {
          if (get().saveStatus === "saved") set({ saveStatus: "idle" });
        }, 2000);
        saveTimers.delete(id);
      }, 300)
    );

    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? updated : n)),
      dirtyTabs: new Set([...s.dirtyTabs, id]),
    }));
  },

  restoreNoteVersion: async (id, title, content) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;

    await createSnapshot(id, note.title, note.content);

    const plainText = stripHtml(content);
    const restoredTitle = title.trim() || extractTitleFromContent(content, plainText) || "Untitled";
    const updated = {
      ...note,
      title: restoredTitle,
      content,
      plainText,
      modifiedAt: Date.now(),
    };

    const existing = saveTimers.get(id);
    if (existing) {
      clearTimeout(existing);
      saveTimers.delete(id);
    }

    set({ saveStatus: "saving" });
    await saveNote(updated);
    await createSnapshot(id, restoredTitle, content);

    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? updated : n)),
      saveStatus: "saved",
      dirtyTabs: new Set([...s.dirtyTabs].filter((t) => t !== id)),
    }));

    setTimeout(() => {
      if (get().saveStatus === "saved") set({ saveStatus: "idle" });
    }, 2000);
  },

  clearNoteHistory: async (id) => {
    await clearSnapshots(id);
    resetSnapshotTracking(id);
  },

  clearAllHistory: async () => {
    await clearAllSnapshots();
    resetSnapshotTracking();
  },

  previewHistorySnapshot: (snapshot) => {
    set({
      historyPreview: {
        snapshotId: snapshot.id,
        noteId: snapshot.noteId,
        title: snapshot.title,
        content: snapshot.content,
        createdAt: snapshot.createdAt,
      },
    });
  },

  clearHistoryPreview: () => set({ historyPreview: null }),

  commitHistoryPreview: async () => {
    const { historyPreview } = get();
    if (!historyPreview) return;
    await get().restoreNoteVersion(
      historyPreview.noteId,
      historyPreview.title,
      historyPreview.content
    );
    set({ historyPreview: null });
  },

  deleteNote: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    const updated = { ...note, deletedAt: Date.now() };
    await saveNote(updated);
    const { settings } = get();
    const openTabs = settings.openTabs.filter((t) => t !== id);
    const activeTabId =
      settings.activeTabId === id
        ? openTabs[openTabs.length - 1] ?? null
        : settings.activeTabId;
    const newSettings = { ...settings, openTabs, activeTabId };
    await saveSettings(newSettings);
    set((s) => ({
      notes: s.notes.filter((n) => n.id !== id),
      trashedNotes: [...s.trashedNotes, updated],
      settings: newSettings,
    }));
  },

  restoreNote: async (id) => {
    const note = get().trashedNotes.find((n) => n.id === id);
    if (!note) return;
    const updated = { ...note, deletedAt: null };
    await saveNote(updated);
    set((s) => ({
      notes: [...s.notes, updated],
      trashedNotes: s.trashedNotes.filter((n) => n.id !== id),
    }));
  },

  permanentDelete: async (id) => {
    await deleteNotePermanently(id);
    set((s) => ({
      trashedNotes: s.trashedNotes.filter((n) => n.id !== id),
    }));
  },

  emptyTrash: async () => {
    const { trashedNotes } = get();
    for (const n of trashedNotes) {
      await deleteNotePermanently(n.id);
    }
    set({ trashedNotes: [] });
  },

  duplicateNoteById: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return null;
    const dup = duplicateNote(note);
    await saveNote(dup);
    const { notes, settings } = get();
    const newSettings = {
      ...settings,
      openTabs: [...settings.openTabs, dup.id],
      activeTabId: dup.id,
    };
    await saveSettings(newSettings);
    set({ notes: [dup, ...notes], settings: newSettings });
    return dup;
  },

  toggleFavorite: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    await get().updateNote(id, { favorite: !note.favorite });
  },

  togglePin: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    await get().updateNote(id, { pinned: !note.pinned });
  },

  setNoteColor: async (id, color) => {
    await get().updateNote(id, { color });
  },

  reorderNotes: async (noteIds) => {
    const { notes } = get();
    const updated = notes.map((n) => {
      const idx = noteIds.indexOf(n.id);
      return idx >= 0 ? { ...n, order: idx } : n;
    });
    for (const n of updated) await saveNote(n);
    set({ notes: updated });
  },

  openTab: async (id) => {
    const { settings } = get();
    if (settings.openTabs.includes(id)) {
      const newSettings = { ...settings, activeTabId: id };
      await saveSettings(newSettings);
      set({ settings: newSettings, historyPreview: null });
      return;
    }
    const newSettings = {
      ...settings,
      openTabs: [...settings.openTabs, id],
      activeTabId: id,
    };
    await saveSettings(newSettings);
    set({ settings: newSettings, historyPreview: null });
  },

  closeTab: async (id) => {
    const { settings } = get();
    const openTabs = settings.openTabs.filter((t) => t !== id);
    const closedTabs = [id, ...settings.closedTabs].slice(0, 20);
    let activeTabId = settings.activeTabId;
    if (activeTabId === id) {
      const idx = settings.openTabs.indexOf(id);
      activeTabId = openTabs[Math.max(0, idx - 1)] ?? null;
    }
    const newSettings = { ...settings, openTabs, activeTabId, closedTabs };
    await saveSettings(newSettings);
    set({ settings: newSettings, historyPreview: null });
  },

  setActiveTab: async (id) => {
    const { settings } = get();
    const newSettings = { ...settings, activeTabId: id };
    await saveSettings(newSettings);
    set({ settings: newSettings, historyPreview: null });
  },

  restoreClosedTab: async () => {
    const { settings } = get();
    if (settings.closedTabs.length === 0) return;
    const [id, ...rest] = settings.closedTabs;
    const noteExists =
      get().notes.some((n) => n.id === id) ||
      get().trashedNotes.some((n) => n.id === id);
    if (!noteExists) {
      await get().updateSettings({ closedTabs: rest });
      return;
    }
    const openTabs = settings.openTabs.includes(id)
      ? settings.openTabs
      : [...settings.openTabs, id];
    const newSettings = {
      ...settings,
      openTabs,
      activeTabId: id,
      closedTabs: rest,
    };
    await saveSettings(newSettings);
    set({ settings: newSettings });
  },

  reorderTabs: async (tabIds) => {
    const { settings } = get();
    const newSettings = { ...settings, openTabs: tabIds };
    await saveSettings(newSettings);
    set({ settings: newSettings });
  },

  updateSettings: async (updates) => {
    const { settings } = get();
    const newSettings = { ...settings, ...updates };
    await saveSettings(newSettings);
    set({ settings: newSettings });
  },

  setSidebarView: (view) => set({ sidebarView: view }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  toggleSidebar: async () => {
    const { settings } = get();
    await get().updateSettings({ sidebarCollapsed: !settings.sidebarCollapsed });
  },

  toggleHistoryPanel: async () => {
    const { settings } = get();
    await get().updateSettings({
      historyPanelCollapsed: !(settings.historyPanelCollapsed ?? false),
    });
  },

  toggleFocusMode: async () => {
    const { settings } = get();
    await get().updateSettings({ focusMode: !settings.focusMode });
  },

  setSortBy: async (sort) => {
    await get().updateSettings({ sortBy: sort });
  },

  setTheme: async (theme) => {
    await get().updateSettings({ theme });
  },

  importFiles: async (files) => {
    let count = 0;
    for (const file of Array.from(files)) {
      const result = await importFile(file);
      for (const note of result.notes) {
        await saveNote(note);
        count++;
      }
    }
    await get().loadNotes();
    return count;
  },

  addCustomTemplate: async (name, content) => {
    const { settings } = get();
    const template = { id: uuidv4(), name, content, isBuiltIn: false };
    await get().updateSettings({
      customTemplates: [...settings.customTemplates, template],
    });
  },

  toggleNoteSelection: (id) => {
    set((s) => {
      const next = new Set(s.selectedNoteIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { selectedNoteIds: next };
    });
  },

  clearSelection: () => set({ selectedNoteIds: new Set() }),

  selectAllNotes: () => {
    set((s) => ({ selectedNoteIds: new Set(s.notes.map((n) => n.id)) }));
  },

  deleteSelectedNotes: async () => {
    const { selectedNoteIds } = get();
    for (const id of selectedNoteIds) {
      await get().deleteNote(id);
    }
    set({ selectedNoteIds: new Set() });
  },

  forceSave: async () => {
    const { notes, settings } = get();
    set({ saveStatus: "saving" });
    for (const n of notes) await saveNote(n);
    await saveSettings(settings);
    set({ saveStatus: "saved" });
    setTimeout(() => {
      if (get().saveStatus === "saved") set({ saveStatus: "idle" });
    }, 2000);
  },

  setSaveStatus: (status) => set({ saveStatus: status }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setHistoryOpen: (open) => set({ historyOpen: open }),
  setTemplatesOpen: (open) => set({ templatesOpen: open }),
  setMarkdownShortcutsOpen: (open) => set({ markdownShortcutsOpen: open }),
  setImportOpen: (open) => set({ importOpen: open }),

  getActiveNote: () => {
    const { notes, settings } = get();
    return notes.find((n) => n.id === settings.activeTabId);
  },

  getSortedNotes: () => {
    const { notes, settings, searchQuery } = get();
    let filtered = notes;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = notes.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.plainText.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return sortNotes(filtered, settings.sortBy);
  },

  getFavorites: () => get().notes.filter((n) => n.favorite),
  getRecentlyEdited: () =>
    [...get().notes].sort((a, b) => b.modifiedAt - a.modifiedAt).slice(0, 10),
}));

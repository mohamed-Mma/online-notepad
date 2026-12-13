import Dexie, { type Table } from "dexie";
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type Note,
  type NoteSnapshot,
} from "@/types";

class OnlineNotepadDatabase extends Dexie {
  notes!: Table<Note>;
  snapshots!: Table<NoteSnapshot>;
  settings!: Table<AppSettings>;

  constructor() {
    super("online-notepad");
    this.version(1).stores({
      notes:
        "id, title, modifiedAt, createdAt, deletedAt, favorite, pinned, order, *tags",
      snapshots: "id, noteId, createdAt",
      settings: "id",
    });
  }
}

export const db = new OnlineNotepadDatabase();

let initialized = false;

export async function initDatabase(): Promise<void> {
  if (initialized) return;

  try {
    await db.open();
    const existing = await db.settings.get("settings");
    if (!existing) {
      await db.settings.put(DEFAULT_SETTINGS);
    }
    initialized = true;
  } catch {
    console.warn("IndexedDB unavailable, using localStorage fallback");
    initialized = true;
  }
}

const LS_PREFIX = "online_notepad_";

function lsGet<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function lsSet<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota exceeded */
  }
}

async function useIndexedDB(): Promise<boolean> {
  try {
    await db.open();
    return true;
  } catch {
    return false;
  }
}

export async function getAllNotes(): Promise<Note[]> {
  if (await useIndexedDB()) {
    return db.notes.toArray();
  }
  return lsGet<Note[]>("notes") ?? [];
}

export async function getActiveNotes(): Promise<Note[]> {
  const all = await getAllNotes();
  return all.filter((n) => !n.deletedAt);
}

export async function getTrashedNotes(): Promise<Note[]> {
  const all = await getAllNotes();
  return all.filter((n) => n.deletedAt);
}

export async function getNote(id: string): Promise<Note | undefined> {
  if (await useIndexedDB()) {
    return db.notes.get(id);
  }
  const notes = lsGet<Note[]>("notes") ?? [];
  return notes.find((n) => n.id === id);
}

export async function saveNote(note: Note): Promise<void> {
  if (await useIndexedDB()) {
    await db.notes.put(note);
    return;
  }
  const notes = lsGet<Note[]>("notes") ?? [];
  const idx = notes.findIndex((n) => n.id === note.id);
  if (idx >= 0) notes[idx] = note;
  else notes.push(note);
  lsSet("notes", notes);
}

export async function deleteNotePermanently(id: string): Promise<void> {
  if (await useIndexedDB()) {
    await db.notes.delete(id);
    await db.snapshots.where("noteId").equals(id).delete();
    return;
  }
  const notes = (lsGet<Note[]>("notes") ?? []).filter((n) => n.id !== id);
  lsSet("notes", notes);
}

export async function getSettings(): Promise<AppSettings> {
  if (await useIndexedDB()) {
    const s = await db.settings.get("settings");
    return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
  }
  return { ...DEFAULT_SETTINGS, ...(lsGet<AppSettings>("settings") ?? {}) };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  if (await useIndexedDB()) {
    await db.settings.put(settings);
    return;
  }
  lsSet("settings", settings);
}

export async function getSnapshots(noteId: string): Promise<NoteSnapshot[]> {
  if (await useIndexedDB()) {
    return db.snapshots.where("noteId").equals(noteId).reverse().sortBy("createdAt");
  }
  const all = lsGet<NoteSnapshot[]>("snapshots") ?? [];
  return all.filter((s) => s.noteId === noteId).sort((a, b) => b.createdAt - a.createdAt);
}

export async function clearSnapshots(noteId: string): Promise<void> {
  if (await useIndexedDB()) {
    await db.snapshots.where("noteId").equals(noteId).delete();
    return;
  }
  const all = lsGet<NoteSnapshot[]>("snapshots") ?? [];
  lsSet(
    "snapshots",
    all.filter((s) => s.noteId !== noteId)
  );
}

export async function clearAllSnapshots(): Promise<void> {
  if (await useIndexedDB()) {
    await db.snapshots.clear();
    return;
  }
  lsSet("snapshots", []);
}

export async function saveSnapshot(snapshot: NoteSnapshot): Promise<void> {
  if (await useIndexedDB()) {
    await db.snapshots.put(snapshot);
    const all = await db.snapshots.where("noteId").equals(snapshot.noteId).sortBy("createdAt");
    if (all.length > 50) {
      const toDelete = all.slice(0, all.length - 50);
      await db.snapshots.bulkDelete(toDelete.map((s) => s.id));
    }
    return;
  }
  const snapshots = lsGet<NoteSnapshot[]>("snapshots") ?? [];
  snapshots.push(snapshot);
  const filtered = snapshots
    .filter((s) => s.noteId === snapshot.noteId)
    .sort((a, b) => b.createdAt - a.createdAt);
  if (filtered.length > 50) filtered.splice(50);
  const other = snapshots.filter((s) => s.noteId !== snapshot.noteId);
  lsSet("snapshots", [...other, ...filtered]);
}

async function readAllNotesFromIndexedDB(): Promise<Note[]> {
  try {
    await db.open();
    return db.notes.toArray();
  } catch {
    return [];
  }
}

function readAllNotesFromLocalStorage(): Note[] {
  return lsGet<Note[]>("notes") ?? [];
}

async function writeAllNotesToIndexedDB(notes: Note[]): Promise<boolean> {
  try {
    await db.open();
    await db.notes.bulkPut(notes);
    return true;
  } catch {
    return false;
  }
}

/** Merge notes from IndexedDB, localStorage fallback, and recover orphaned data. */
export async function recoverStorageIfNeeded(): Promise<void> {
  const idbNotes = await readAllNotesFromIndexedDB();
  const lsNotes = readAllNotesFromLocalStorage();
  const idbIds = new Set(idbNotes.map((note) => note.id));

  if (idbNotes.length === 0 && lsNotes.length > 0) {
    const migrated = await writeAllNotesToIndexedDB(lsNotes);
    if (migrated) return;
  }

  const uniqueLocalNotes = lsNotes.filter((note) => !idbIds.has(note.id));
  if (uniqueLocalNotes.length > 0) {
    await writeAllNotesToIndexedDB([...idbNotes, ...uniqueLocalNotes]);
  }
}

export async function restoreNotesFromBackup(notes: Note[]): Promise<void> {
  for (const note of notes) {
    await saveNote(note);
  }
}

export async function getStorageUsage(): Promise<number> {
  if (typeof navigator !== "undefined" && navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    return est.usage ?? 0;
  }
  return 0;
}

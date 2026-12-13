import { v4 as uuidv4 } from "uuid";
import { getAllNotes, saveSnapshot } from "./db";
import { notesFromBackupJson, notesToJson } from "./export";
import type { Note, NoteSnapshot } from "@/types";

const BACKUP_KEY = "online_notepad_auto_backup";
const BACKUP_INTERVAL = 5 * 60 * 1000;

let backupTimer: ReturnType<typeof setInterval> | null = null;

export function startAutoBackup(): void {
  void writeAutoBackup();
  if (backupTimer) return;
  backupTimer = setInterval(async () => {
    await writeAutoBackup();
  }, BACKUP_INTERVAL);
}

export async function writeAutoBackup(): Promise<void> {
  try {
    const notes = await getAllNotes();
    localStorage.setItem(BACKUP_KEY, notesToJson(notes));
    localStorage.setItem(`${BACKUP_KEY}_time`, String(Date.now()));
  } catch {
    /* ignore */
  }
}

export function readAutoBackupNotes(): Note[] | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(BACKUP_KEY);
  if (!raw) return null;
  return notesFromBackupJson(raw);
}

export function stopAutoBackup(): void {
  if (backupTimer) {
    clearInterval(backupTimer);
    backupTimer = null;
  }
}

export function getLastBackupTime(): number | null {
  const t = localStorage.getItem(`${BACKUP_KEY}_time`);
  return t ? parseInt(t, 10) : null;
}

export async function createSnapshot(
  noteId: string,
  title: string,
  content: string
): Promise<void> {
  const snapshot: NoteSnapshot = {
    id: uuidv4(),
    noteId,
    title,
    content,
    createdAt: Date.now(),
  };
  await saveSnapshot(snapshot);
}

let lastSnapshotContent = new Map<string, string>();

export function resetSnapshotTracking(noteId?: string): void {
  if (noteId) {
    lastSnapshotContent.delete(noteId);
    localStorage.removeItem(`snapshot_time_${noteId}`);
    return;
  }

  lastSnapshotContent.clear();
  for (let i = localStorage.length - 1; i >= 0; i -= 1) {
    const key = localStorage.key(i);
    if (key?.startsWith("snapshot_time_")) {
      localStorage.removeItem(key);
    }
  }
}

export async function maybeSnapshot(noteId: string, title: string, content: string): Promise<void> {
  const prev = lastSnapshotContent.get(noteId);
  if (prev === content) return;
  const timeSince = Date.now();
  const lastKey = `snapshot_time_${noteId}`;
  const lastTime = parseInt(localStorage.getItem(lastKey) ?? "0", 10);
  if (timeSince - lastTime < 60000) return;
  await createSnapshot(noteId, title, content);
  lastSnapshotContent.set(noteId, content);
  localStorage.setItem(lastKey, String(timeSince));
}

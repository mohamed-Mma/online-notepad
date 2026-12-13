import { v4 as uuidv4 } from "uuid";
import type { Note, NoteColor } from "@/types";

export function stripHtml(html: string): string {
  if (typeof document === "undefined") {
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent?.trim() ?? "";
}

export function extractTitleFromContent(content: string, plainText?: string): string {
  const text = plainText ?? stripHtml(content);
  const firstLine = text.split("\n").find((l) => l.trim())?.trim();
  return firstLine?.slice(0, 120) || "Untitled";
}

export function getPreview(content: string, maxLength = 100): string {
  const text = stripHtml(content);
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "…";
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countCharacters(text: string): number {
  return text.length;
}

export function readingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 200));
}

export function createNote(partial?: Partial<Note>): Note {
  const now = Date.now();
  return {
    id: uuidv4(),
    title: partial?.title ?? "Untitled",
    content: partial?.content ?? "",
    tags: partial?.tags ?? [],
    color: partial?.color ?? "default",
    favorite: partial?.favorite ?? false,
    pinned: partial?.pinned ?? false,
    createdAt: partial?.createdAt ?? now,
    modifiedAt: partial?.modifiedAt ?? now,
    deletedAt: partial?.deletedAt ?? null,
    order: partial?.order ?? now,
    plainText: partial?.plainText ?? "",
  };
}

export function duplicateNote(note: Note): Note {
  const now = Date.now();
  return {
    ...note,
    id: uuidv4(),
    title: `${note.title} (copy)`,
    createdAt: now,
    modifiedAt: now,
    order: now,
    favorite: false,
    pinned: false,
    deletedAt: null,
  };
}

export function sortNotes(notes: Note[], sortBy: string): Note[] {
  const pinned = notes.filter((n) => n.pinned);
  const unpinned = notes.filter((n) => !n.pinned);

  const sortFn = (a: Note, b: Note): number => {
    switch (sortBy) {
      case "newest":
        return b.createdAt - a.createdAt;
      case "oldest":
        return a.createdAt - b.createdAt;
      case "alphabetical":
        return a.title.localeCompare(b.title);
      case "recently_edited":
        return b.modifiedAt - a.modifiedAt;
      case "manual":
        return a.order - b.order;
      default:
        return b.modifiedAt - a.modifiedAt;
    }
  };

  pinned.sort(sortFn);
  unpinned.sort(sortFn);
  return [...pinned, ...unpinned];
}

export function extractWikiLinks(content: string): string[] {
  const regex = /\[\[([^\]]+)\]\]/g;
  const links: string[] = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    links.push(match[1].trim());
  }
  return links;
}

export function findBacklinks(notes: Note[], title: string): Note[] {
  const lower = title.toLowerCase();
  return notes.filter((n) => {
    if (n.title.toLowerCase() === lower) return false;
    return (
      n.content.includes(`[[${title}]]`) ||
      n.plainText.toLowerCase().includes(title.toLowerCase())
    );
  });
}

export function getChecklistProgress(html: string): { done: number; total: number } {
  const done = (html.match(/data-checked="true"/g) ?? []).length;
  const unchecked = (html.match(/data-checked="false"/g) ?? []).length;
  const total = done + unchecked;
  return { done, total };
}

export const COLOR_OPTIONS: { value: NoteColor; label: string }[] = [
  { value: "default", label: "None" },
  { value: "red", label: "Red" },
  { value: "orange", label: "Orange" },
  { value: "yellow", label: "Yellow" },
  { value: "green", label: "Green" },
  { value: "blue", label: "Blue" },
  { value: "purple", label: "Purple" },
  { value: "pink", label: "Pink" },
];

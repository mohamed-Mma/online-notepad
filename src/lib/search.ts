import Fuse, { type FuseResultMatch } from "fuse.js";
import type { Note } from "@/types";

export interface SearchResult {
  note: Note;
  matches?: readonly FuseResultMatch[];
  score?: number;
}

export function createSearchIndex(notes: Note[]): Fuse<Note> {
  return new Fuse(notes, {
    keys: [
      { name: "title", weight: 0.4 },
      { name: "plainText", weight: 0.35 },
      { name: "tags", weight: 0.25 },
    ],
    threshold: 0.35,
    includeMatches: true,
    ignoreLocation: true,
  });
}

export function searchNotes(notes: Note[], query: string): SearchResult[] {
  if (!query.trim()) return [];
  const fuse = createSearchIndex(notes);
  return fuse.search(query).map((r) => ({
    note: r.item,
    matches: r.matches,
    score: r.score,
  }));
}

export function highlightMatch(text: string, query: string): string {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  return text.replace(regex, "<mark>$1</mark>");
}

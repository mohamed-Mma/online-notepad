import type { Note } from "@/types";
import { createNote, stripHtml } from "./note-utils";

export interface ImportResult {
  notes: Note[];
  errors: string[];
}

export function importMarkdown(text: string, filename?: string): ImportResult {
  const errors: string[] = [];
  const titleMatch = text.match(/^#\s+(.+)$/m);
  const title = titleMatch?.[1] ?? filename?.replace(/\.[^.]+$/, "") ?? "Imported Note";
  const content = text
    .replace(/^#\s+.+\n*/m, "")
    .split("\n")
    .map((line) => {
      if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
      if (line.startsWith("# ")) return `<h1>${line.slice(2)}</h1>`;
      if (line.startsWith("- ")) return `<li>${line.slice(2)}</li>`;
      if (!line.trim()) return "<br>";
      return `<p>${line}</p>`;
    })
    .join("");

  const note = createNote({ title, content, plainText: stripHtml(content) });
  return { notes: [note], errors };
}

export function importText(text: string, filename?: string): ImportResult {
  const title = filename?.replace(/\.[^.]+$/, "") ?? "Imported Note";
  const lines = text.split("\n");
  const content = lines.map((l) => (l.trim() ? `<p>${l}</p>` : "<br>")).join("");
  const note = createNote({ title, content, plainText: text });
  return { notes: [note], errors: [] };
}

export function importJson(text: string): ImportResult {
  const errors: string[] = [];
  try {
    const data = JSON.parse(text);
    const rawNotes = Array.isArray(data) ? data : data.notes;
    if (!Array.isArray(rawNotes)) {
      return { notes: [], errors: ["Invalid JSON format"] };
    }
    const notes = rawNotes.map((n: Partial<Note>) =>
      createNote({
        title: n.title ?? "Imported",
        content: n.content ?? "",
        tags: n.tags ?? [],
        color: n.color ?? "default",
        favorite: n.favorite ?? false,
        pinned: n.pinned ?? false,
        plainText: n.plainText ?? stripHtml(n.content ?? ""),
      })
    );
    return { notes, errors };
  } catch {
    return { notes: [], errors: ["Failed to parse JSON"] };
  }
}

export async function importFile(file: File): Promise<ImportResult> {
  const text = await file.text();
  const ext = file.name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "md":
    case "markdown":
      return importMarkdown(text, file.name);
    case "txt":
      return importText(text, file.name);
    case "json":
      return importJson(text);
    default:
      return importText(text, file.name);
  }
}

import TurndownService from "turndown";
import { jsPDF } from "jspdf";
import { v4 as uuidv4 } from "uuid";
import type { Note } from "@/types";
import { stripHtml } from "./note-utils";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

export function noteToMarkdown(note: Note): string {
  const md = turndown.turndown(note.content);
  const tags = note.tags.length ? `\n\nTags: ${note.tags.map((t) => `#${t}`).join(" ")}` : "";
  return `# ${note.title}\n\n${md}${tags}`;
}

export function noteToText(note: Note): string {
  return `${note.title}\n\n${stripHtml(note.content)}`;
}

export function noteToHtml(note: Note): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${note.title}</title>
<style>body{font-family:system-ui;max-width:720px;margin:2rem auto;line-height:1.7;color:#1a1a1a}h1{border-bottom:1px solid #eee;padding-bottom:.5rem}</style>
</head><body><h1>${note.title}</h1>${note.content}</body></html>`;
}

export async function noteToPdf(note: Note): Promise<Blob> {
  const doc = new jsPDF();
  const text = noteToText(note);
  const lines = doc.splitTextToSize(text, 180);
  doc.setFontSize(16);
  doc.text(note.title, 15, 20);
  doc.setFontSize(11);
  doc.text(lines.slice(1), 15, 35);
  return doc.output("blob");
}

export function notesToJson(notes: Note[]): string {
  return JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), notes },
    null,
    2
  );
}

export function notesFromBackupJson(text: string): Note[] | null {
  try {
    const data = JSON.parse(text) as { notes?: Partial<Note>[] } | Partial<Note>[];
    const rawNotes = Array.isArray(data) ? data : data.notes;
    if (!Array.isArray(rawNotes) || rawNotes.length === 0) return null;

    const now = Date.now();
    return rawNotes.map((note) => ({
      id: typeof note.id === "string" ? note.id : uuidv4(),
      title: note.title ?? "Untitled",
      content: note.content ?? "",
      tags: Array.isArray(note.tags) ? note.tags : [],
      color: note.color ?? "default",
      favorite: Boolean(note.favorite),
      pinned: Boolean(note.pinned),
      createdAt: typeof note.createdAt === "number" ? note.createdAt : now,
      modifiedAt: typeof note.modifiedAt === "number" ? note.modifiedAt : now,
      deletedAt: note.deletedAt ?? null,
      order: typeof note.order === "number" ? note.order : now,
      plainText: note.plainText ?? stripHtml(note.content ?? ""),
    }));
  } catch {
    return null;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadText(content: string, filename: string, mime = "text/plain"): void {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export async function exportNote(
  note: Note,
  format: "markdown" | "txt" | "html" | "pdf" | "json"
): Promise<void> {
  const safeName = note.title.replace(/[^a-z0-9]/gi, "_").slice(0, 50) || "note";
  switch (format) {
    case "markdown":
      downloadText(noteToMarkdown(note), `${safeName}.md`, "text/markdown");
      break;
    case "txt":
      downloadText(noteToText(note), `${safeName}.txt`);
      break;
    case "html":
      downloadText(noteToHtml(note), `${safeName}.html`, "text/html");
      break;
    case "pdf": {
      const blob = await noteToPdf(note);
      downloadBlob(blob, `${safeName}.pdf`);
      break;
    }
    case "json":
      downloadText(notesToJson([note]), `${safeName}.json`, "application/json");
      break;
  }
}

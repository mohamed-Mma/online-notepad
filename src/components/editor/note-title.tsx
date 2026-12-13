"use client";

import { useRef, useState, useEffect } from "react";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

interface NoteTitleProps {
  noteId: string;
  title: string;
  readOnly?: boolean;
}

export function NoteTitle({ noteId, title, readOnly = false }: NoteTitleProps) {
  const updateNote = useAppStore((s) => s.updateNote);
  const saveNoteContent = useAppStore((s) => s.saveNoteContent);
  const focusMode = useAppStore((s) => s.settings.focusMode);
  const [value, setValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(title);
  }, [title, noteId]);

  if (focusMode) return null;

  if (readOnly) {
    return (
      <div
        className={cn(
          "w-full text-2xl font-semibold px-8 pt-6 pb-2 text-muted-foreground"
        )}
      >
        {value || "Untitled"}
      </div>
    );
  }

  const handleBlur = () => {
    const trimmed = value.trim() || "Untitled";
    setValue(trimmed);
    const note = useAppStore.getState().notes.find((n) => n.id === noteId);
    if (note) {
      updateNote(noteId, { title: trimmed });
      saveNoteContent(noteId, trimmed, note.content);
    }
  };

  return (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          inputRef.current?.blur();
        }
      }}
      className={cn(
        "w-full text-2xl font-semibold bg-transparent border-none outline-none",
        "placeholder:text-muted-foreground px-8 pt-6 pb-2"
      )}
      placeholder="Untitled"
    />
  );
}

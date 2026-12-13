"use client";

import { formatDistanceToNow } from "date-fns";
import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";

export function TrashView() {
  const { trashedNotes, restoreNote, permanentDelete, emptyTrash } = useAppStore();

  if (trashedNotes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <Trash2 className="size-12 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Trash is empty</h2>
        <p className="text-sm text-muted-foreground">Deleted notes will appear here.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Trash ({trashedNotes.length})</h2>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            if (confirm("Permanently delete all notes in trash?")) emptyTrash();
          }}
        >
          Empty Trash
        </Button>
      </div>
      <div className="space-y-2 max-w-2xl">
        {trashedNotes.map((note) => (
          <div
            key={note.id}
            className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/30"
          >
            <div>
              <p className="font-medium">{note.title}</p>
              <p className="text-xs text-muted-foreground">
                Deleted {formatDistanceToNow(note.deletedAt!, { addSuffix: true })}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => restoreNote(note.id)}>
                <RotateCcw className="size-3 mr-1" />
                Restore
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (confirm("Permanently delete this note?")) permanentDelete(note.id);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

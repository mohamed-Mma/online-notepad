"use client";

import { useCallback, useEffect, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { History, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getSnapshots } from "@/lib/db";
import { useAppStore } from "@/store/app-store";
import type { NoteSnapshot } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function NoteHistoryPanel({ hideHeader = false }: { hideHeader?: boolean }) {
  const activeNote = useAppStore((s) => s.getActiveNote());
  const historyPreview = useAppStore((s) => s.historyPreview);
  const previewHistorySnapshot = useAppStore((s) => s.previewHistorySnapshot);
  const clearHistoryPreview = useAppStore((s) => s.clearHistoryPreview);
  const commitHistoryPreview = useAppStore((s) => s.commitHistoryPreview);
  const clearNoteHistory = useAppStore((s) => s.clearNoteHistory);
  const saveStatus = useAppStore((s) => s.saveStatus);
  const [snapshots, setSnapshots] = useState<NoteSnapshot[]>([]);

  const isPreviewing = historyPreview?.noteId === activeNote?.id;

  const loadSnapshots = useCallback(async (noteId: string) => {
    setSnapshots(await getSnapshots(noteId));
  }, []);

  useEffect(() => {
    if (!activeNote) {
      setSnapshots([]);
      return;
    }
    loadSnapshots(activeNote.id);
  }, [activeNote?.id, activeNote?.modifiedAt, saveStatus, loadSnapshots]);

  const clearHistory = async () => {
    if (!activeNote) return;
    if (!confirm("Clear all history for this note? This cannot be undone.")) return;
    await clearNoteHistory(activeNote.id);
    clearHistoryPreview();
    setSnapshots([]);
    toast.success("History cleared");
  };

  const commitPreview = async () => {
    if (!isPreviewing) return;
    if (!confirm("Restore this version? Current content will be saved as a new snapshot.")) return;
    await commitHistoryPreview();
    toast.success("Version restored");
    if (activeNote) {
      await loadSnapshots(activeNote.id);
    }
  };

  if (!activeNote) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <History className="size-8 mb-2 text-muted-foreground opacity-50" />
        <p className="text-sm text-muted-foreground">Open a note to view its history</p>
      </div>
    );
  }

  if (snapshots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <History className="size-8 mb-2 text-muted-foreground opacity-50" />
        <p className="text-sm text-muted-foreground">No history yet</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Snapshots save automatically as you edit
        </p>
      </div>
    );
  }

  const currentSnapshotId = snapshots.find(
    (s) => s.title === activeNote.title && s.content === activeNote.content
  )?.id;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {!hideHeader && (
        <div className="px-4 pb-2 flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            History
          </p>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs text-muted-foreground"
            onClick={clearHistory}
          >
            <Trash2 className="size-3 mr-1" />
            Clear
          </Button>
        </div>
      )}

      {hideHeader && snapshots.length > 0 && (
        <div className="px-4 pb-2 flex items-center justify-end shrink-0">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs text-muted-foreground"
            onClick={clearHistory}
          >
            <Trash2 className="size-3 mr-1" />
            Clear
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
        {snapshots.map((snapshot) => {
          const isSelected = historyPreview?.snapshotId === snapshot.id;
          const isCurrent = snapshot.id === currentSnapshotId;
          return (
            <button
              key={snapshot.id}
              type="button"
              onClick={() => previewHistorySnapshot(snapshot)}
              className={cn(
                "w-full text-left rounded-lg px-3 py-2.5 transition-colors hover:bg-accent/50",
                isSelected && "bg-accent ring-1 ring-primary"
              )}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <p className="font-medium text-sm truncate">{snapshot.title}</p>
                    {isCurrent && (
                      <Badge
                        variant="outline"
                        className="shrink-0 bg-white text-foreground border-border dark:bg-white dark:text-neutral-900"
                      >
                        Current
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    {format(snapshot.createdAt, "MMM d, h:mm a")}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground shrink-0 text-right">
                  {formatDistanceToNow(snapshot.createdAt, { addSuffix: true })}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {isPreviewing && historyPreview && (
        <div className="border-t p-3 space-y-2 shrink-0">
          <p className="text-xs text-muted-foreground">
            Previewing {format(historyPreview.createdAt, "MMM d, h:mm a")}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={clearHistoryPreview}>
              Cancel
            </Button>
            <Button size="sm" className="flex-1" onClick={commitPreview}>
              Restore
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

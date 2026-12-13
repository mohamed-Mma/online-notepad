"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/store/app-store";
import { getSnapshots } from "@/lib/db";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import type { NoteSnapshot } from "@/types";
import { History } from "lucide-react";
import { cn } from "@/lib/utils";

export function HistoryDialog() {
  const {
    historyOpen,
    setHistoryOpen,
    getActiveNote,
    historyPreview,
    previewHistorySnapshot,
    clearHistoryPreview,
    commitHistoryPreview,
  } = useAppStore();
  const activeNote = getActiveNote();
  const [snapshots, setSnapshots] = useState<NoteSnapshot[]>([]);

  useEffect(() => {
    if (historyOpen && activeNote) {
      getSnapshots(activeNote.id).then(setSnapshots);
    }
  }, [historyOpen, activeNote]);

  const isPreviewing = historyPreview?.noteId === activeNote?.id;

  return (
    <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Note History</DialogTitle>
        </DialogHeader>
        {snapshots.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="size-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No history yet. Snapshots are saved automatically.</p>
          </div>
        ) : (
          <>
            <ScrollArea className="max-h-80">
              <div className="space-y-2">
                {snapshots.map((snapshot) => (
                  <button
                    key={snapshot.id}
                    type="button"
                    onClick={() => {
                      previewHistorySnapshot(snapshot);
                      setHistoryOpen(false);
                    }}
                    className={cn(
                      "w-full text-left flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50",
                      historyPreview?.snapshotId === snapshot.id && "bg-accent ring-1 ring-primary"
                    )}
                  >
                    <div>
                      <p className="text-sm font-medium">{snapshot.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(snapshot.createdAt, "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
            {isPreviewing && (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={clearHistoryPreview}>
                  Cancel preview
                </Button>
                <Button className="flex-1" onClick={() => commitHistoryPreview()}>
                  Restore version
                </Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

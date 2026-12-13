"use client";

import { History, PanelRight, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { NoteHistoryPanel } from "@/components/notes/note-history-panel";

export function RightHistorySidebar() {
  const { settings, toggleHistoryPanel } = useAppStore();
  const collapsed = settings.historyPanelCollapsed ?? false;

  if (settings.focusMode) {
    return null;
  }

  if (collapsed) {
    return (
      <div className="w-12 border-l flex flex-col items-center py-3 gap-2 bg-sidebar shrink-0">
        <Button variant="ghost" size="icon-sm" onClick={toggleHistoryPanel} title="Show history">
          <PanelRight className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <aside className="w-72 border-l flex flex-col bg-sidebar shrink-0 h-full">
      <div className="p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <History className="size-4 text-muted-foreground" />
          <span className="font-semibold text-sm tracking-tight">History</span>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={toggleHistoryPanel} title="Hide history">
          <PanelRightClose className="size-4" />
        </Button>
      </div>
      <div className="flex-1 flex flex-col min-h-0">
        <NoteHistoryPanel hideHeader />
      </div>
    </aside>
  );
}

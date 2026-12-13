"use client";

import { Cloud, CloudOff, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export function StatusBar() {
  const { saveStatus, settings, toggleFocusMode } = useAppStore();

  if (settings.focusMode) return null;

  return (
    <div className="h-7 border-t bg-muted/30 flex items-center justify-between px-4 text-xs text-muted-foreground shrink-0">
      <div className="flex items-center gap-2">
        {saveStatus === "saving" && (
          <>
            <Cloud className="size-3 animate-pulse" />
            <span>Saving...</span>
          </>
        )}
        {saveStatus === "saved" && (
          <>
            <Cloud className="size-3 text-green-500" />
            <span className="text-green-600 dark:text-green-400">Saved</span>
          </>
        )}
        {saveStatus === "idle" && (
          <>
            <CloudOff className="size-3" />
            <span>All changes saved locally</span>
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-5"
          onClick={toggleFocusMode}
        >
          {settings.focusMode ? (
            <Minimize2 className="size-3" />
          ) : (
            <Maximize2 className="size-3" />
          )}
        </Button>
        <span className={cn(settings.openTabs.length > 0 && "")}>
          {settings.openTabs.length} tab{settings.openTabs.length !== 1 ? "s" : ""} open
        </span>
      </div>
    </div>
  );
}

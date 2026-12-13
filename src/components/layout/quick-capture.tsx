"use client";

import { Plus } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function QuickCapture() {
  const { createNewNote, settings } = useAppStore();

  if (settings.focusMode) return null;

  return (
    <Tooltip>
      <TooltipTrigger
        onClick={() => createNewNote()}
        className="fixed bottom-8 right-8 size-12 rounded-full shadow-lg z-50 bg-primary text-primary-foreground inline-flex items-center justify-center hover:bg-primary/90 transition-colors"
      >
        <Plus className="size-5" />
      </TooltipTrigger>
      <TooltipContent side="left">Quick capture (⌘N)</TooltipContent>
    </Tooltip>
  );
}

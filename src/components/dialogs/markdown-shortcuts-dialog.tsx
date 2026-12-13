"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppStore } from "@/store/app-store";

const SHORTCUTS = [
  { keys: "⌘/Ctrl + N", action: "New note" },
  { keys: "⌘/Ctrl + S", action: "Force save" },
  { keys: "⌘/Ctrl + F", action: "Search" },
  { keys: "⌘/Ctrl + P", action: "Command palette / Quick open" },
  { keys: "⌘/Ctrl + B", action: "Bold" },
  { keys: "⌘/Ctrl + I", action: "Italic" },
  { keys: "⌘/Ctrl + K", action: "Insert link" },
  { keys: "⌘/Ctrl + /", action: "This shortcuts list" },
  { keys: "⌘/Ctrl + Shift + T", action: "Restore closed tab" },
  { keys: "Alt + ←/→", action: "Switch tabs" },
  { keys: "Escape", action: "Close dialogs" },
  { keys: "# + Space", action: "Heading 1" },
  { keys: "## + Space", action: "Heading 2" },
  { keys: "### + Space", action: "Heading 3" },
  { keys: "- + Space", action: "Bullet list" },
  { keys: "1. + Space", action: "Numbered list" },
  { keys: "[] + Space", action: "Checklist" },
  { keys: "> + Space", action: "Quote" },
  { keys: "``` + Space", action: "Code block" },
  { keys: "---", action: "Horizontal rule" },
  { keys: "**text**", action: "Bold" },
  { keys: "*text*", action: "Italic" },
  { keys: "[[Note]]", action: "Wiki link" },
];

export function MarkdownShortcutsDialog() {
  const { markdownShortcutsOpen, setMarkdownShortcutsOpen } = useAppStore();

  return (
    <Dialog open={markdownShortcutsOpen} onOpenChange={setMarkdownShortcutsOpen}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
        </DialogHeader>
        <div className="space-y-1">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between py-1.5 text-sm">
              <span className="text-muted-foreground">{s.action}</span>
              <kbd className="px-2 py-0.5 rounded bg-muted text-xs font-mono">{s.keys}</kbd>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

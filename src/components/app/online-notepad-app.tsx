"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useAppStore } from "@/store/app-store";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { LeftSidebar } from "@/components/layout/left-sidebar";
import { RightHistorySidebar } from "@/components/layout/right-history-sidebar";
import { StatusBar } from "@/components/layout/status-bar";
import { QuickCapture } from "@/components/layout/quick-capture";
import { NoteEditor } from "@/components/editor/note-editor";
import { NoteTitle } from "@/components/editor/note-title";
import { CommandPalette } from "@/components/dialogs/command-palette";
import { SearchDialog } from "@/components/dialogs/search-dialog";
import { SettingsDialog } from "@/components/dialogs/settings-dialog";
import { TemplatesDialog } from "@/components/dialogs/templates-dialog";
import { ImportDialog } from "@/components/dialogs/import-dialog";
import { HistoryDialog } from "@/components/dialogs/history-dialog";
import { MarkdownShortcutsDialog } from "@/components/dialogs/markdown-shortcuts-dialog";
import { format } from "date-fns";
import { FileText, Focus, History } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OnlineNotepadApp() {
  const { initialized, init, settings, getActiveNote, toggleFocusMode, historyPreview, clearHistoryPreview, commitHistoryPreview } =
    useAppStore();
  const { setTheme } = useTheme();

  useKeyboardShortcuts();

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    setTheme(settings.theme);
  }, [settings.theme, setTheme]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      useAppStore.getState().forceSave();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const activeNote = getActiveNote();
  const isPreviewing = historyPreview?.noteId === activeNote?.id;
  const editorContent = isPreviewing && historyPreview
    ? historyPreview.content
    : activeNote?.content ?? "";
  const editorTitle = isPreviewing && historyPreview
    ? historyPreview.title
    : activeNote?.title ?? "";

  const handleCommitPreview = async () => {
    if (!confirm("Restore this version? Current content will be saved as a new snapshot.")) return;
    await commitHistoryPreview();
  };

  if (!initialized) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 rounded-xl bg-primary flex items-center justify-center animate-pulse">
            <FileText className="size-5 text-primary-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Loading Online Notepad...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="flex flex-1 min-h-0">
        <LeftSidebar />

        <main className="flex-1 flex flex-col min-w-0 bg-background">
          {activeNote ? (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {isPreviewing && (
                <div className="flex items-center justify-between gap-3 px-8 py-2 border-b bg-muted/40 shrink-0">
                  <div className="flex items-center gap-2 min-w-0 text-sm text-muted-foreground">
                    <History className="size-4 shrink-0" />
                    <span className="truncate">
                      Previewing version from{" "}
                      {historyPreview &&
                        format(historyPreview.createdAt, "MMM d, h:mm a")}
                    </span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={clearHistoryPreview}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleCommitPreview}>
                      Restore version
                    </Button>
                  </div>
                </div>
              )}
              <NoteTitle noteId={activeNote.id} title={editorTitle} readOnly={isPreviewing} />
              <div className="flex-1 overflow-hidden">
                <NoteEditor
                  key={activeNote.id}
                  noteId={activeNote.id}
                  content={editorContent}
                  previewMode={isPreviewing}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="size-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <FileText className="size-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No note selected</h2>
              <p className="text-muted-foreground text-sm max-w-sm mb-6">
                Select a note from the sidebar or create a new one to get started.
              </p>
              <div className="flex gap-2">
                <Button onClick={() => useAppStore.getState().setTemplatesOpen(true)}>
                  New Note
                </Button>
                <Button variant="outline" onClick={() => useAppStore.getState().setCommandPaletteOpen(true)}>
                  Quick Open
                </Button>
              </div>
            </div>
          )}

          <StatusBar />
        </main>

        <RightHistorySidebar />
      </div>

      {settings.focusMode && (
        <Button
          variant="outline"
          size="sm"
          className="fixed top-4 right-4 z-50 opacity-50 hover:opacity-100"
          onClick={toggleFocusMode}
        >
          <Focus className="size-4 mr-1" />
          Exit Focus
        </Button>
      )}

      <QuickCapture />
      <CommandPalette />
      <SearchDialog />
      <SettingsDialog />
      <TemplatesDialog />
      <ImportDialog />
      <HistoryDialog />
      <MarkdownShortcutsDialog />
    </div>
  );
}

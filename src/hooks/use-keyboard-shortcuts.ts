"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";

export function useKeyboardShortcuts() {
  const store = useAppStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if (mod && e.key === "n") {
        e.preventDefault();
        store.createNewNote();
        return;
      }

      if (mod && e.key === "s") {
        e.preventDefault();
        store.forceSave();
        return;
      }

      if (mod && e.key === "f") {
        e.preventDefault();
        store.setSearchOpen(true);
        return;
      }

      if (mod && e.key === "p") {
        e.preventDefault();
        store.setCommandPaletteOpen(true);
        return;
      }

      if (mod && e.key === "/") {
        e.preventDefault();
        store.setMarkdownShortcutsOpen(true);
        return;
      }

      if (mod && e.shiftKey && e.key === "t") {
        e.preventDefault();
        store.restoreClosedTab();
        return;
      }

      if (e.key === "Escape") {
        store.setCommandPaletteOpen(false);
        store.setSearchOpen(false);
        store.setSettingsOpen(false);
        store.setHistoryOpen(false);
        store.setTemplatesOpen(false);
        store.setMarkdownShortcutsOpen(false);
        store.setImportOpen(false);
        return;
      }

      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        const { settings } = store;
        const idx = settings.openTabs.indexOf(settings.activeTabId ?? "");
        if (idx < settings.openTabs.length - 1) {
          store.setActiveTab(settings.openTabs[idx + 1]);
        }
        return;
      }

      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        const { settings } = store;
        const idx = settings.openTabs.indexOf(settings.activeTabId ?? "");
        if (idx > 0) {
          store.setActiveTab(settings.openTabs[idx - 1]);
        }
        return;
      }

      if (mod && e.key === "b" && isInput) {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("online-notepad:format", { detail: "bold" }));
        return;
      }

      if (mod && e.key === "i" && isInput) {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("online-notepad:format", { detail: "italic" }));
        return;
      }

      if (mod && e.key === "k" && isInput) {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("online-notepad:format", { detail: "link" }));
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [store]);
}

"use client";

import {
  Search,
  Plus,
  Settings,
  PanelLeftClose,
  PanelLeft,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/app-store";
import { OpenNotesNav } from "@/components/layout/open-notes-nav";

export function LeftSidebar() {
  const {
    settings,
    searchQuery,
    toggleSidebar,
    setSearchQuery,
    setSearchOpen,
    createNewNote,
    setTemplatesOpen,
    setSettingsOpen,
  } = useAppStore();

  if (settings.sidebarCollapsed || settings.focusMode) {
    return (
      <div className="w-12 border-r flex flex-col items-center py-3 gap-2 bg-sidebar shrink-0">
        <Button variant="ghost" size="icon-sm" onClick={toggleSidebar}>
          <PanelLeft className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => createNewNote()}>
          <Plus className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => setSearchOpen(true)}>
          <Search className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <aside className="w-72 border-r flex flex-col bg-sidebar shrink-0 h-full">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="size-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg tracking-tight">Online Notepad</span>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={toggleSidebar}>
          <PanelLeftClose className="size-4" />
        </Button>
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            className="pl-8 h-9"
          />
        </div>
      </div>

      <div className="px-3 pb-2">
        <Button className="w-full justify-start gap-2" size="sm" onClick={() => setTemplatesOpen(true)}>
          <Plus className="size-4" />
          New Note
        </Button>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <OpenNotesNav />
      </div>

      <div className="p-2 border-t">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings className="size-4" />
          Settings
        </Button>
      </div>
    </aside>
  );
}

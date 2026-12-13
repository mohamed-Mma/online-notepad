"use client";

import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useAppStore } from "@/store/app-store";
import {
  FilePlus,
  Trash2,
  Copy,
  Star,
  Pin,
  Download,
  Upload,
  Search,
  Sun,
  Moon,
  Monitor,
  Focus,
  Calendar,
  BarChart3,
  FileText,
  History,
} from "lucide-react";
import { exportNote } from "@/lib/export";
import { getAllTemplates } from "@/lib/templates";

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    createNewNote,
    createDailyNote,
    getActiveNote,
    deleteNote,
    duplicateNoteById,
    toggleFavorite,
    togglePin,
    setSearchOpen,
    setSettingsOpen,
    setImportOpen,
    setHistoryOpen,
    setTemplatesOpen,
    toggleFocusMode,
    setTheme,
    notes,
    openTab,
    settings,
  } = useAppStore();

  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!commandPaletteOpen) setQuery("");
  }, [commandPaletteOpen]);

  const activeNote = getActiveNote();
  const filteredNotes = query
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(query.toLowerCase()) ||
          n.plainText.toLowerCase().includes(query.toLowerCase())
      )
    : notes.slice(0, 10);

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <CommandInput
        placeholder="Type a command or search notes..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => { setTemplatesOpen(true); setCommandPaletteOpen(false); }}>
            <FilePlus className="mr-2 size-4" />
            New Note
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => { createDailyNote(); setCommandPaletteOpen(false); }}>
            <Calendar className="mr-2 size-4" />
            Today&apos;s Note
          </CommandItem>
          <CommandItem onSelect={() => { setSearchOpen(true); setCommandPaletteOpen(false); }}>
            <Search className="mr-2 size-4" />
            Search
            <CommandShortcut>⌘F</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => { setImportOpen(true); setCommandPaletteOpen(false); }}>
            <Upload className="mr-2 size-4" />
            Import
          </CommandItem>
          <CommandItem onSelect={() => { toggleFocusMode(); setCommandPaletteOpen(false); }}>
            <Focus className="mr-2 size-4" />
            Toggle Focus Mode
          </CommandItem>
          <CommandItem onSelect={() => { setSettingsOpen(true); setCommandPaletteOpen(false); }}>
            <BarChart3 className="mr-2 size-4" />
            Settings
          </CommandItem>
        </CommandGroup>

        {activeNote && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Current Note">
              <CommandItem onSelect={() => { duplicateNoteById(activeNote.id); setCommandPaletteOpen(false); }}>
                <Copy className="mr-2 size-4" />
                Duplicate
              </CommandItem>
              <CommandItem onSelect={() => { toggleFavorite(activeNote.id); setCommandPaletteOpen(false); }}>
                <Star className="mr-2 size-4" />
                {activeNote.favorite ? "Unfavorite" : "Favorite"}
              </CommandItem>
              <CommandItem onSelect={() => { togglePin(activeNote.id); setCommandPaletteOpen(false); }}>
                <Pin className="mr-2 size-4" />
                {activeNote.pinned ? "Unpin" : "Pin"}
              </CommandItem>
              <CommandItem onSelect={() => { setHistoryOpen(true); setCommandPaletteOpen(false); }}>
                <History className="mr-2 size-4" />
                Note History
              </CommandItem>
              <CommandItem onSelect={() => { exportNote(activeNote, "markdown"); setCommandPaletteOpen(false); }}>
                <Download className="mr-2 size-4" />
                Export as Markdown
              </CommandItem>
              <CommandItem onSelect={() => { exportNote(activeNote, "json"); setCommandPaletteOpen(false); }}>
                <Download className="mr-2 size-4" />
                Export as JSON
              </CommandItem>
              <CommandItem
                className="text-destructive"
                onSelect={() => { deleteNote(activeNote.id); setCommandPaletteOpen(false); }}
              >
                <Trash2 className="mr-2 size-4" />
                Delete
              </CommandItem>
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="Theme">
          <CommandItem onSelect={() => { setTheme("light"); setCommandPaletteOpen(false); }}>
            <Sun className="mr-2 size-4" />
            Light
          </CommandItem>
          <CommandItem onSelect={() => { setTheme("dark"); setCommandPaletteOpen(false); }}>
            <Moon className="mr-2 size-4" />
            Dark
          </CommandItem>
          <CommandItem onSelect={() => { setTheme("system"); setCommandPaletteOpen(false); }}>
            <Monitor className="mr-2 size-4" />
            System
          </CommandItem>
        </CommandGroup>

        {filteredNotes.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Notes">
              {filteredNotes.map((note) => (
                <CommandItem
                  key={note.id}
                  onSelect={() => { openTab(note.id); setCommandPaletteOpen(false); }}
                >
                  <FileText className="mr-2 size-4" />
                  {note.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="Templates">
          {getAllTemplates(settings.customTemplates).map((t) => (
            <CommandItem
              key={t.id}
              onSelect={() => { createNewNote(t); setCommandPaletteOpen(false); }}
            >
              <FilePlus className="mr-2 size-4" />
              {t.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

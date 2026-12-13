"use client";

import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useAppStore } from "@/store/app-store";
import { searchNotes } from "@/lib/search";
import { FileText } from "lucide-react";
import { getPreview } from "@/lib/note-utils";

export function SearchDialog() {
  const { searchOpen, setSearchOpen, notes, openTab } = useAppStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!searchOpen) setQuery("");
  }, [searchOpen]);

  const results = query.trim() ? searchNotes(notes, query) : [];

  return (
    <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
      <CommandInput
        placeholder="Search titles, content, and tags..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>
          {query.trim() ? "No notes found." : "Start typing to search..."}
        </CommandEmpty>
        {results.length > 0 && (
          <CommandGroup heading={`${results.length} result${results.length !== 1 ? "s" : ""}`}>
            {results.map(({ note }) => (
              <CommandItem
                key={note.id}
                onSelect={() => {
                  openTab(note.id);
                  setSearchOpen(false);
                }}
              >
                <FileText className="mr-2 size-4 shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium truncate">{note.title}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {getPreview(note.content, 80)}
                  </p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}

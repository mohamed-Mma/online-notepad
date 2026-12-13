"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Star,
  Pin,
  GripVertical,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { getPreview } from "@/lib/note-utils";
import { NOTE_COLORS, type Note } from "@/types";
import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { COLOR_OPTIONS } from "@/lib/note-utils";

function SortableNoteItem({ note }: { note: Note }) {
  const {
    settings,
    openTab,
    toggleFavorite,
    togglePin,
    deleteNote,
    duplicateNoteById,
    setNoteColor,
    selectedNoteIds,
    toggleNoteSelection,
  } = useAppStore();

  const isActive = settings.activeTabId === note.id;
  const isSelected = selectedNoteIds.has(note.id);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: note.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger
        ref={setNodeRef}
        style={style}
        className={cn(
          "group flex items-start gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors",
          isActive ? "bg-accent" : "hover:bg-accent/50",
          isSelected && "ring-1 ring-primary"
        )}
        onClick={() => openTab(note.id)}
      >
          <button
            className="opacity-0 group-hover:opacity-100 mt-1 cursor-grab touch-none"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="size-3.5 text-muted-foreground" />
          </button>

          <Checkbox
            checked={isSelected}
            onCheckedChange={() => toggleNoteSelection(note.id)}
            onClick={(e) => e.stopPropagation()}
            className="mt-1 opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100"
          />

          {note.color !== "default" && (
            <div
              className="w-1 self-stretch rounded-full shrink-0 mt-0.5"
              style={{ backgroundColor: NOTE_COLORS[note.color] }}
            />
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-sm truncate">{note.title}</span>
              {note.pinned && <Pin className="size-3 text-muted-foreground shrink-0" />}
              {note.favorite && <Star className="size-3 text-yellow-500 fill-yellow-500 shrink-0" />}
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {getPreview(note.content, 60)}
            </p>
            <p className="text-[10px] text-muted-foreground/70 mt-1">
              {formatDistanceToNow(note.modifiedAt, { addSuffix: true })}
            </p>
          </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={() => openTab(note.id)}>Open</ContextMenuItem>
        <ContextMenuItem onClick={() => duplicateNoteById(note.id)}>Duplicate</ContextMenuItem>
        <ContextMenuItem onClick={() => toggleFavorite(note.id)}>
          {note.favorite ? "Remove from favorites" : "Add to favorites"}
        </ContextMenuItem>
        <ContextMenuItem onClick={() => togglePin(note.id)}>
          {note.pinned ? "Unpin" : "Pin"}
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Color</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            {COLOR_OPTIONS.map((c) => (
              <ContextMenuItem key={c.value} onClick={() => setNoteColor(note.id, c.value)}>
                <div
                  className="size-3 rounded-full mr-2 border"
                  style={{ backgroundColor: NOTE_COLORS[c.value] === "transparent" ? "#ccc" : NOTE_COLORS[c.value] }}
                />
                {c.label}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem className="text-destructive" onClick={() => deleteNote(note.id)}>
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

interface NoteListProps {
  notes: Note[];
  emptyMessage?: string;
}

export function NoteList({ notes, emptyMessage = "No notes yet" }: NoteListProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const reorderNotes = useAppStore((s) => s.reorderNotes);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const virtualizer = useVirtualizer({
    count: notes.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 76,
    overscan: 10,
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = notes.findIndex((n) => n.id === active.id);
    const newIndex = notes.findIndex((n) => n.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = [...notes];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);
    reorderNotes(reordered.map((n) => n.id));
  };

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={notes.map((n) => n.id)} strategy={verticalListSortingStrategy}>
        <div ref={parentRef} className="flex-1 overflow-y-auto px-2 py-1">
          <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
            {virtualizer.getVirtualItems().map((item) => (
              <div
                key={item.key}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${item.start}px)`,
                }}
              >
                <SortableNoteItem note={notes[item.index]} />
              </div>
            ))}
          </div>
        </div>
      </SortableContext>
    </DndContext>
  );
}

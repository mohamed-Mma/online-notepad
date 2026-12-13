"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FileText, X } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { NOTE_COLORS, type NoteColor } from "@/types";
import { cn } from "@/lib/utils";

function SortableNoteNavItem({
  id,
  title,
  color,
  isActive,
  isDirty,
}: {
  id: string;
  title: string;
  color: NoteColor;
  isActive: boolean;
  isDirty: boolean;
}) {
  const { setActiveTab, closeTab } = useAppStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer",
        isActive
          ? "bg-accent text-accent-foreground font-medium"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
      )}
      onClick={() => setActiveTab(id)}
      onMouseDown={(e) => {
        if (e.button === 1) {
          e.preventDefault();
          closeTab(id);
        }
      }}
    >
      {color !== "default" ? (
        <div
          className="size-2 rounded-full shrink-0"
          style={{ backgroundColor: NOTE_COLORS[color] }}
        />
      ) : (
        <FileText className="size-4 shrink-0 opacity-70" />
      )}
      <span className="truncate flex-1 text-left">{title || "Untitled"}</span>
      {isDirty && <span className="text-primary text-xs shrink-0">●</span>}
      <button
        type="button"
        className="opacity-0 group-hover:opacity-100 hover:bg-accent rounded p-0.5 shrink-0"
        onClick={(e) => {
          e.stopPropagation();
          closeTab(id);
        }}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

export function OpenNotesNav() {
  const { settings, notes, dirtyTabs, reorderTabs } = useAppStore();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const tabs = [...settings.openTabs];
    const oldIndex = tabs.indexOf(active.id as string);
    const newIndex = tabs.indexOf(over.id as string);
    if (oldIndex < 0 || newIndex < 0) return;
    const [moved] = tabs.splice(oldIndex, 1);
    tabs.splice(newIndex, 0, moved);
    reorderTabs(tabs);
  };

  if (settings.openTabs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
        <FileText className="size-8 mb-2 text-muted-foreground opacity-50" />
        <p className="text-sm text-muted-foreground">No open notes</p>
        <p className="text-xs text-muted-foreground/70 mt-1">Create or open a note to get started</p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <p className="px-4 pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider shrink-0">
        Notes
      </p>
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={settings.openTabs} strategy={verticalListSortingStrategy}>
            <div className="space-y-0.5">
              {settings.openTabs.map((tabId) => {
                const note = notes.find((n) => n.id === tabId);
                if (!note) return null;
                return (
                  <SortableNoteNavItem
                    key={tabId}
                    id={tabId}
                    title={note.title}
                    color={note.color}
                    isActive={settings.activeTabId === tabId}
                    isDirty={dirtyTabs.has(tabId)}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}

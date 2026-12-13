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
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { X } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

function SortableTab({ id, title, isActive, isDirty }: {
  id: string;
  title: string;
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
        "group flex items-center gap-1.5 px-3 py-1.5 text-sm border-r cursor-pointer shrink-0 max-w-[180px] transition-colors",
        isActive
          ? "bg-background text-foreground border-b-2 border-b-primary"
          : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
      )}
      onClick={() => setActiveTab(id)}
      onMouseDown={(e) => {
        if (e.button === 1) {
          e.preventDefault();
          closeTab(id);
        }
      }}
    >
      <span className="truncate">{title}</span>
      {isDirty && <span className="text-primary text-xs">●</span>}
      <button
        className="opacity-0 group-hover:opacity-100 hover:bg-accent rounded p-0.5"
        onClick={(e) => {
          e.stopPropagation();
          closeTab(id);
        }}
      >
        <X className="size-3" />
      </button>
    </div>
  );
}

export function TabBar() {
  const { settings, notes, dirtyTabs, reorderTabs } = useAppStore();
  const focusMode = settings.focusMode;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  if (focusMode || settings.openTabs.length === 0) return null;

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

  return (
    <div className="flex items-center border-b bg-muted/20 overflow-x-auto shrink-0">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={settings.openTabs} strategy={horizontalListSortingStrategy}>
          {settings.openTabs.map((tabId) => {
            const note = notes.find((n) => n.id === tabId);
            if (!note) return null;
            return (
              <SortableTab
                key={tabId}
                id={tabId}
                title={note.title}
                isActive={settings.activeTabId === tabId}
                isDirty={dirtyTabs.has(tabId)}
              />
            );
          })}
        </SortableContext>
      </DndContext>
    </div>
  );
}

"use client";

import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Code,
  Code2,
  Minus,
  Highlighter,
  Palette,
  RemoveFormatting,
  Link,
  Table,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const COLORS = [
  "#000000", "#ef4444", "#f97316", "#eab308",
  "#22c55e", "#3b82f6", "#a855f7", "#ec4899",
];

const HIGHLIGHTS = [
  "#fef08a", "#bbf7d0", "#bfdbfe", "#e9d5ff", "#fecdd3",
];

interface EditorToolbarProps {
  editor: Editor | null;
}

function ToolButton({
  onClick,
  active,
  disabled,
  tooltip,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  tooltip: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "inline-flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-muted disabled:opacity-50",
          active && "bg-accent"
        )}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="bottom">{tooltip}</TooltipContent>
    </Tooltip>
  );
}

export function EditorToolbar({ editor }: EditorToolbarProps) {
  if (!editor) return null;

  return (
    <div className="flex items-center gap-0.5 px-4 py-2 border-b bg-background/80 backdrop-blur-sm flex-wrap sticky top-0 z-10">
      <ToolButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} tooltip="Bold (⌘B)">
        <Bold className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} tooltip="Italic (⌘I)">
        <Italic className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} tooltip="Underline">
        <Underline className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} tooltip="Strikethrough">
        <Strikethrough className="size-4" />
      </ToolButton>

      <div className="w-px h-5 bg-border mx-1" />

      <ToolButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })} tooltip="Heading 1">
        <Heading1 className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} tooltip="Heading 2">
        <Heading2 className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} tooltip="Heading 3">
        <Heading3 className="size-4" />
      </ToolButton>

      <div className="w-px h-5 bg-border mx-1" />

      <ToolButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} tooltip="Bullet list">
        <List className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} tooltip="Numbered list">
        <ListOrdered className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive("taskList")} tooltip="Checklist">
        <ListChecks className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} tooltip="Quote">
        <Quote className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} tooltip="Code block">
        <Code2 className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} tooltip="Inline code">
        <Code className="size-4" />
      </ToolButton>
      <ToolButton onClick={() => editor.chain().focus().setHorizontalRule().run()} tooltip="Divider">
        <Minus className="size-4" />
      </ToolButton>
      <ToolButton
        onClick={() => {
          const url = window.prompt("Enter URL");
          if (url) editor.chain().focus().setLink({ href: url }).run();
        }}
        active={editor.isActive("link")}
        tooltip="Link (⌘K)"
      >
        <Link className="size-4" />
      </ToolButton>
      <ToolButton
        onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        tooltip="Table"
      >
        <Table className="size-4" />
      </ToolButton>

      <div className="w-px h-5 bg-border mx-1" />

      <Popover>
        <PopoverTrigger
          className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-muted"
        >
          <Highlighter className="size-4" />
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <div className="flex gap-1">
            {HIGHLIGHTS.map((c) => (
              <button
                key={c}
                className="size-6 rounded border"
                style={{ backgroundColor: c }}
                onClick={() => editor.chain().focus().toggleHighlight({ color: c }).run()}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger
          className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-muted"
        >
          <Palette className="size-4" />
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <div className="flex gap-1">
            {COLORS.map((c) => (
              <button
                key={c}
                className="size-6 rounded border"
                style={{ backgroundColor: c }}
                onClick={() => editor.chain().focus().setColor(c).run()}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <ToolButton
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        tooltip="Clear formatting"
      >
        <RemoveFormatting className="size-4" />
      </ToolButton>
    </div>
  );
}

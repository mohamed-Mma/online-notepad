"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Typography from "@tiptap/extension-typography";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { useEffect, useCallback, useRef } from "react";
import { useAppStore } from "@/store/app-store";
import { EditorToolbar } from "./editor-toolbar";
import { processWikiLinks } from "./extensions/wiki-link";
import { Indent } from "./extensions/indent";
import { cn } from "@/lib/utils";

const lowlight = createLowlight(common);

function insertImageFromFile(editor: Editor, file: File) {
  const reader = new FileReader();
  reader.onload = () => {
    const src = reader.result;
    if (typeof src === "string") {
      editor.chain().focus().setImage({ src }).run();
    }
  };
  reader.readAsDataURL(file);
}

interface NoteEditorProps {
  noteId: string;
  content: string;
  previewMode?: boolean;
}

export function NoteEditor({ noteId, content, previewMode = false }: NoteEditorProps) {
  const editorRef = useRef<Editor | null>(null);
  const saveNoteContent = useAppStore((s) => s.saveNoteContent);
  const settings = useAppStore((s) => s.settings);
  const focusMode = settings.focusMode;

  const handleUpdate = useCallback(
    (editor: Editor) => {
      if (previewMode) return;
      const html = editor.getHTML();
      const currentTitle =
        useAppStore.getState().notes.find((n) => n.id === noteId)?.title ?? "Untitled";
      saveNoteContent(noteId, currentTitle, html);
    },
    [noteId, saveNoteContent, previewMode]
  );

  const editor = useEditor({
    editable: !previewMode,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        horizontalRule: false,
      }),
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Link.configure({ openOnClick: false, autolink: true }),
      Image.configure({
        inline: false,
        allowBase64: true,
        resize: {
          enabled: true,
          minWidth: 80,
          minHeight: 80,
          alwaysPreserveAspectRatio: true,
        },
      }),
      Placeholder.configure({ placeholder: "Start writing..." }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Typography,
      HorizontalRule,
      CodeBlockLowlight.configure({ lowlight }),
      Indent,
    ],
    content: processWikiLinks(content),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-neutral dark:prose-invert max-w-none focus:outline-none min-h-[calc(100vh-200px)]",
          settings.wordWrap ? "whitespace-pre-wrap" : "whitespace-pre overflow-x-auto"
        ),
        style: `font-size: ${settings.fontSize}px; line-height: ${settings.lineHeight}; font-family: ${
          settings.fontFamily === "mono"
            ? "var(--font-geist-mono), monospace"
            : settings.fontFamily === "system"
              ? "system-ui, sans-serif"
              : "var(--font-geist-sans), sans-serif"
        }`,
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of Array.from(items)) {
          if (item.type.startsWith("image/")) {
            event.preventDefault();
            const file = item.getAsFile();
            const editorInstance = editorRef.current;
            if (!file || !editorInstance) return true;
            insertImageFromFile(editorInstance, file);
            return true;
          }
        }
        return false;
      },
      handleDrop: (_view, event) => {
        const files = event.dataTransfer?.files;
        if (!files?.length) return false;
        for (const file of Array.from(files)) {
          if (file.type.startsWith("image/")) {
            event.preventDefault();
            const editorInstance = editorRef.current;
            if (!editorInstance) return true;
            insertImageFromFile(editorInstance, file);
            return true;
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => handleUpdate(ed),
  });

  useEffect(() => {
    editorRef.current = editor ?? null;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!previewMode);
  }, [editor, previewMode]);

  useEffect(() => {
    if (!editor) return;
    const nextContent = processWikiLinks(content);
    if (editor.getHTML() !== nextContent) {
      editor.commands.setContent(nextContent, { emitUpdate: false });
    }
  }, [noteId, content, editor]);

  useEffect(() => {
    if (!editor) return;
    const formatHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail as string;
      switch (detail) {
        case "bold":
          editor.chain().focus().toggleBold().run();
          break;
        case "italic":
          editor.chain().focus().toggleItalic().run();
          break;
        case "link": {
          const url = window.prompt("Enter URL");
          if (url) editor.chain().focus().setLink({ href: url }).run();
          break;
        }
      }
    };
    document.addEventListener("online-notepad:format", formatHandler);
    return () => document.removeEventListener("online-notepad:format", formatHandler);
  }, [editor]);

  useEffect(() => {
    if (!editor || previewMode) return;
    editor.commands.focus("end");
  }, [noteId, editor, previewMode]);

  return (
    <div className="flex flex-col h-full">
      {!focusMode && !previewMode && <EditorToolbar editor={editor} />}
      <div className="flex-1 overflow-y-auto px-8 py-6 w-full">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

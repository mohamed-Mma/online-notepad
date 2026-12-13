import { Extension, type CommandProps } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { AllSelection, TextSelection } from "@tiptap/pm/state";

export interface IndentOptions {
  types: string[];
  minLevel: number;
  maxLevel: number;
}

const INDENT_STEP_REM = 1.5;

function parseIndentLevel(element: HTMLElement): number {
  const dataIndent = element.getAttribute("data-indent");
  if (dataIndent) {
    const level = Number(dataIndent);
    if (Number.isFinite(level) && level > 0) {
      return level;
    }
  }

  const marginLeft = element.style.marginLeft;
  if (marginLeft.endsWith("rem")) {
    const rem = Number.parseFloat(marginLeft);
    if (Number.isFinite(rem) && rem > 0) {
      return Math.round(rem / INDENT_STEP_REM);
    }
  }

  return 0;
}

function indentStyle(level: number): string {
  return `margin-left: ${level * INDENT_STEP_REM}rem`;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    indent: {
      indent: () => ReturnType;
      outdent: () => ReturnType;
    };
  }
}

function getIndentableBlocks(
  doc: ProseMirrorNode,
  selection: TextSelection | AllSelection,
  types: string[]
): Array<{ node: ProseMirrorNode; pos: number }> {
  const blocks: Array<{ node: ProseMirrorNode; pos: number }> = [];

  if (selection.empty) {
    const { $from } = selection;
    for (let depth = $from.depth; depth > 0; depth -= 1) {
      const node = $from.node(depth);
      if (types.includes(node.type.name)) {
        blocks.push({ node, pos: $from.before(depth) });
        break;
      }
    }
    return blocks;
  }

  doc.nodesBetween(selection.from, selection.to, (node, pos) => {
    if (types.includes(node.type.name)) {
      blocks.push({ node, pos });
      return false;
    }
    return true;
  });

  return blocks;
}

export const Indent = Extension.create<IndentOptions>({
  name: "indent",

  addOptions() {
    return {
      types: ["paragraph", "heading"],
      minLevel: 0,
      maxLevel: 8,
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: 0,
            keepOnSplit: false,
            parseHTML: (element) => parseIndentLevel(element),
            renderHTML: (attributes) => {
              const level = attributes.indent || 0;
              if (level <= 0) {
                return {};
              }
              return {
                "data-indent": level,
                style: indentStyle(level),
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    const updateIndent =
      (delta: number) =>
      () =>
      ({ tr, state, dispatch }: CommandProps) => {
        const { selection } = state;

        if (!(selection instanceof TextSelection || selection instanceof AllSelection)) {
          return false;
        }

        const blocks = getIndentableBlocks(state.doc, selection, this.options.types);
        if (blocks.length === 0) {
          return false;
        }

        let changed = false;
        let nextTr = tr.setSelection(selection);

        for (const { node, pos } of blocks) {
          const current = (node.attrs.indent as number) || 0;
          const next = Math.min(
            this.options.maxLevel,
            Math.max(this.options.minLevel, current + delta)
          );

          if (next === current) {
            continue;
          }

          nextTr = nextTr.setNodeMarkup(pos, node.type, {
            ...node.attrs,
            indent: next,
          });
          changed = true;
        }

        if (!changed) {
          return false;
        }

        dispatch?.(nextTr);
        return true;
      };

    return {
      indent: updateIndent(1),
      outdent: updateIndent(-1),
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => {
        if (
          this.editor.isActive("listItem") ||
          this.editor.isActive("taskItem") ||
          this.editor.isActive("table")
        ) {
          return false;
        }
        if (this.editor.isActive("codeBlock")) {
          return this.editor.commands.insertContent("\t");
        }
        return this.editor.commands.indent();
      },
      "Shift-Tab": () => {
        if (
          this.editor.isActive("listItem") ||
          this.editor.isActive("taskItem") ||
          this.editor.isActive("table")
        ) {
          return false;
        }
        return this.editor.commands.outdent();
      },
    };
  },
});

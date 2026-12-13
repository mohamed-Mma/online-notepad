import { Mark, mergeAttributes } from "@tiptap/core";

export const WikiLink = Mark.create({
  name: "wikiLink",

  addAttributes() {
    return {
      title: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-wiki-link]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-wiki-link": "",
        class: "wiki-link text-primary underline cursor-pointer",
      }),
      0,
    ];
  },
});

export function processWikiLinks(html: string): string {
  return html.replace(
    /\[\[([^\]]+)\]\]/g,
    '<span data-wiki-link class="wiki-link text-primary underline cursor-pointer">$1</span>'
  );
}

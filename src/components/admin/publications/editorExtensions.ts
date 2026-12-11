import { mergeAttributes, Node } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";
import { CALLOUTS, imagePathFromUrl, isCalloutVariant, safeHref, type CalloutVariant } from "@/lib/publications/content";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    callout: {
      /** Wrap the selection in a highlight box, change its kind, or remove it if it's already that kind. */
      toggleCallout: (variant: CalloutVariant) => ReturnType;
    };
  }
}

/** Highlight boxes: "Key points", "Tip" and "When to seek help". */
export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "(paragraph | bulletList | orderedList)+",
  defining: true,

  addAttributes() {
    return {
      variant: {
        default: "key",
        parseHTML: (element) => (isCalloutVariant(element.getAttribute("data-callout")) ? element.getAttribute("data-callout") : "key"),
        renderHTML: (attributes) => ({ "data-callout": attributes.variant, "data-label": CALLOUTS[attributes.variant as CalloutVariant]?.label ?? "" }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-callout]" }, { tag: "aside[data-callout]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { class: "pub-callout" }), 0];
  },

  addCommands() {
    return {
      toggleCallout:
        (variant) =>
        ({ editor, commands }) => {
          if (editor.isActive(this.name, { variant })) return commands.lift(this.name);
          if (editor.isActive(this.name)) return commands.updateAttributes(this.name, { variant });
          return commands.wrapIn(this.name, { variant });
        },
    };
  },
});

/** Images with an optional caption (stored in "title"). Only images uploaded to our storage are kept. */
export const Figure = Image.extend({
  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (element) => {
          const img = (element as HTMLElement).querySelector("img");
          const src = img?.getAttribute("src");
          if (!img || !imagePathFromUrl(src)) return false;
          return { src, alt: img.getAttribute("alt") ?? "", title: (element as HTMLElement).querySelector("figcaption")?.textContent ?? "" };
        },
      },
      {
        tag: "img[src]",
        getAttrs: (element) => (imagePathFromUrl((element as HTMLElement).getAttribute("src")) ? {} : false),
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    const { title, ...attributes } = HTMLAttributes;
    const caption = typeof title === "string" && title.trim() ? [["figcaption", {}, title]] : [];
    return ["figure", { class: "pub-figure" }, ["img", mergeAttributes(attributes, { draggable: "false" })], ...caption] as never;
  },
}).configure({ inline: false, allowBase64: false });

export const editorExtensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    strike: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      isAllowedUri: (url) => Boolean(safeHref(url)),
      HTMLAttributes: { rel: "noopener noreferrer", target: null },
    },
  }),
  Callout,
  Figure,
  Placeholder.configure({
    placeholder: ({ node }) => (node.type.name === "heading" ? "Section heading" : "Start writing. Use the toolbar for headings, lists, highlight boxes and images…"),
  }),
];

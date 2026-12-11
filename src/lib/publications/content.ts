// Article bodies are stored as structured editor JSON (never raw HTML). The server cleans every
// body with cleanDoc before saving, and the public renderer only draws the node types listed here,
// so nothing pasted into the editor can run scripts or load outside content on the website.
// Shared by the editor (browser) and the server.

export const PUBLICATION_BUCKET = "publication-images";

export type DocMark = { type: string; attrs?: Record<string, unknown> };
export type DocNode = { type: string; attrs?: Record<string, unknown>; content?: DocNode[]; marks?: DocMark[]; text?: string };

export const CALLOUTS = {
  key: { label: "Key points", editorLabel: "Key points" },
  tip: { label: "Tip", editorLabel: "Tip" },
  warning: { label: "When to seek help", editorLabel: "When to seek help" },
} as const;
export type CalloutVariant = keyof typeof CALLOUTS;
export const isCalloutVariant = (value: unknown): value is CalloutVariant => typeof value === "string" && value in CALLOUTS;

export const EMPTY_DOC: DocNode = { type: "doc", content: [{ type: "paragraph" }] };

const MAX_NODES = 20000;
const MAX_TEXT = 200000;

function imageBase() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  return base ? `${base}/storage/v1/object/public/${PUBLICATION_BUCKET}/` : null;
}

/** Public URL for a stored image path, or null. */
export function publicationImageUrl(path: string | null | undefined) {
  const base = imageBase();
  if (!path || !base) return null;
  return `${base}${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** The storage path of one of our own image URLs, or null for anything else. */
export function imagePathFromUrl(url: unknown) {
  const base = imageBase();
  if (typeof url !== "string" || !base || !url.startsWith(base)) return null;
  try {
    const path = url.slice(base.length).split("/").map(decodeURIComponent).join("/");
    return /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg|png)$/.test(path) ? path : null;
  } catch {
    return null;
  }
}

/** Links may go to web pages, email, phone, or pages and sections of this site. */
export function safeHref(value: unknown) {
  if (typeof value !== "string") return null;
  const href = value.trim();
  if (!href || href.length > 2000) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return href;
  if (/^\/(?!\/)/.test(href) || href.startsWith("#")) return href;
  return null;
}

const BLOCK_CONTAINERS = new Set(["doc", "blockquote", "listItem", "callout"]);
const INLINE_PARENTS = new Set(["paragraph", "heading"]);
const LISTS = new Set(["bulletList", "orderedList"]);
const ALLOWED_MARKS = new Set(["bold", "italic", "underline", "link"]);

const clip = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, max) : "");

/**
 * A safe copy of an editor document: only known node types, marks and attributes survive. Unknown
 * wrappers are unwrapped so their text is kept; anything else is dropped.
 */
export function cleanDoc(input: unknown): DocNode {
  let nodes = 0;
  let textLength = 0;

  const cleanMarks = (marks: unknown): DocMark[] | undefined => {
    if (!Array.isArray(marks)) return undefined;
    const out: DocMark[] = [];
    for (const mark of marks) {
      const type = (mark as DocMark)?.type;
      if (!ALLOWED_MARKS.has(type) || out.some((existing) => existing.type === type)) continue;
      if (type === "link") {
        const href = safeHref((mark as DocMark).attrs?.href);
        if (href) out.push({ type, attrs: { href } });
      } else out.push({ type });
    }
    return out.length ? out : undefined;
  };

  const inline = (children: unknown): DocNode[] => {
    const out: DocNode[] = [];
    if (!Array.isArray(children)) return out;
    for (const child of children as DocNode[]) {
      if (++nodes > MAX_NODES || !child || typeof child !== "object") continue;
      if (child.type === "text") {
        const text = clip(child.text, MAX_TEXT - textLength);
        if (!text) continue;
        textLength += text.length;
        const marks = cleanMarks(child.marks);
        out.push(marks ? { type: "text", text, marks } : { type: "text", text });
      } else if (child.type === "hardBreak") out.push({ type: "hardBreak" });
      else if (Array.isArray(child.content)) out.push(...inline(child.content));
    }
    return out;
  };

  const blocks = (children: unknown, parent: string): DocNode[] => {
    const out: DocNode[] = [];
    if (!Array.isArray(children)) return out;
    for (const child of children as DocNode[]) {
      if (++nodes > MAX_NODES || !child || typeof child !== "object") continue;
      const node = block(child, parent);
      if (Array.isArray(node)) out.push(...node);
      else if (node) out.push(node);
    }
    return out;
  };

  const block = (node: DocNode, parent: string): DocNode | DocNode[] | null => {
    switch (node.type) {
      case "paragraph": {
        const content = inline(node.content);
        return content.length ? { type: "paragraph", content } : { type: "paragraph" };
      }
      case "heading": {
        if (parent === "listItem" || parent === "callout") return block({ type: "paragraph", content: node.content }, parent);
        const level = node.attrs?.level === 3 ? 3 : 2;
        const content = inline(node.content);
        return content.length ? { type: "heading", attrs: { level }, content } : null;
      }
      case "bulletList":
      case "orderedList": {
        const items = (Array.isArray(node.content) ? node.content : [])
          .filter((item) => item?.type === "listItem")
          .map((item) => ({ type: "listItem", content: ensureBlock(blocks(item.content, "listItem")) }));
        if (!items.length) return null;
        if (node.type === "orderedList") {
          const start = Number(node.attrs?.start);
          return { type: "orderedList", attrs: { start: Number.isInteger(start) && start > 0 && start < 10000 ? start : 1 }, content: items };
        }
        return { type: "bulletList", content: items };
      }
      case "blockquote": {
        const content = blocks(node.content, "blockquote");
        return content.length ? { type: "blockquote", content } : null;
      }
      case "callout": {
        if (parent !== "doc") return blocks(node.content, parent);
        const content = blocks(node.content, "callout").filter((child) => child.type === "paragraph" || LISTS.has(child.type));
        return content.length ? { type: "callout", attrs: { variant: isCalloutVariant(node.attrs?.variant) ? node.attrs.variant : "key" }, content } : null;
      }
      case "horizontalRule":
        return parent === "doc" ? { type: "horizontalRule" } : null;
      case "image": {
        if (!imagePathFromUrl(node.attrs?.src)) return null;
        const image: DocNode = { type: "image", attrs: { src: node.attrs!.src, alt: clip(node.attrs?.alt, 200), title: clip(node.attrs?.title, 300) } };
        return parent === "doc" ? image : null;
      }
      default:
        // Unknown wrappers (for example from pasted content): keep what's inside.
        if (Array.isArray(node.content)) {
          const inner = node.content.some((child) => child?.type === "text") ? [{ type: "paragraph", content: inline(node.content) }] : blocks(node.content, parent);
          return inner;
        }
        return null;
    }
  };

  const ensureBlock = (content: DocNode[]) => (content.length ? content : [{ type: "paragraph" }]);

  const root = input && typeof input === "object" && (input as DocNode).type === "doc" ? (input as DocNode) : EMPTY_DOC;
  return { type: "doc", content: ensureBlock(blocks(root.content, "doc")) };
}

/** Plain text of a document, with blocks separated by new lines. */
export function docText(doc: DocNode): string {
  const parts: string[] = [];
  const walk = (node: DocNode) => {
    if (node.type === "text") parts.push(node.text ?? "");
    else if (node.type === "hardBreak") parts.push(" ");
    node.content?.forEach(walk);
    if (BLOCK_CONTAINERS.has(node.type) || INLINE_PARENTS.has(node.type) || node.type === "image") parts.push("\n");
  };
  walk(doc);
  return parts.join("").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export const wordCount = (text: string) => (text.match(/\S+/g) ?? []).length;

/** About 200 words a minute, a comfortable pace for health reading. */
export const readMinutes = (text: string) => Math.max(1, Math.min(240, Math.round(wordCount(text) / 200)));

/** Every image stored for this article (in the body), for clean-up of unused files. */
export function docImagePaths(doc: DocNode): string[] {
  const paths: string[] = [];
  const walk = (node: DocNode) => {
    if (node.type === "image") {
      const path = imagePathFromUrl(node.attrs?.src);
      if (path) paths.push(path);
    }
    node.content?.forEach(walk);
  };
  walk(doc);
  return paths;
}

const inlineText = (node: DocNode): string => (node.type === "text" ? node.text ?? "" : node.type === "hardBreak" ? " " : (node.content ?? []).map(inlineText).join(""));

/** Gives each heading a readable, unique id ("how-cpap-works", "how-cpap-works-2"). Call in document order. */
export function headingIdMaker() {
  const used = new Map<string, number>();
  return (text: string) => {
    const base =
      text
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "section";
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };
}

/** The article's sections (level-2 and level-3 headings), for the contents list. */
export function docOutline(doc: DocNode) {
  const makeId = headingIdMaker();
  const outline: { id: string; text: string; level: 2 | 3 }[] = [];
  const walk = (node: DocNode) => {
    if (node.type === "heading") {
      const text = inlineText(node).trim();
      outline.push({ id: makeId(text), text, level: node.attrs?.level === 3 ? 3 : 2 });
      return;
    }
    node.content?.forEach(walk);
  };
  walk(doc);
  return outline;
}

export { inlineText };

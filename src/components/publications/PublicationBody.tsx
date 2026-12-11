import { Fragment, type ReactNode } from "react";
import { Lightbulb, ListChecks, TriangleAlert } from "lucide-react";
import { CALLOUTS, headingIdMaker, imagePathFromUrl, inlineText, isCalloutVariant, safeHref, type DocMark, type DocNode } from "@/lib/publications/content";

const CALLOUT_ICON = { key: ListChecks, tip: Lightbulb, warning: TriangleAlert } as const;

function withMarks(text: ReactNode, marks: DocMark[] | undefined, key: string): ReactNode {
  return (marks ?? []).reduce<ReactNode>((child, mark, index) => {
    const markKey = `${key}-${index}`;
    switch (mark.type) {
      case "bold":
        return <strong key={markKey}>{child}</strong>;
      case "italic":
        return <em key={markKey}>{child}</em>;
      case "underline":
        return <u key={markKey}>{child}</u>;
      case "link": {
        const href = safeHref(mark.attrs?.href);
        if (!href) return child;
        const external = /^https?:\/\//i.test(href);
        return (
          <a key={markKey} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {child}
          </a>
        );
      }
      default:
        return child;
    }
  }, text);
}

/**
 * Draws an article body from its stored structure. Only known node types are drawn, so the output
 * is always safe, and it uses the same "publication-prose" styles as the admin editor.
 */
export function PublicationBody({ doc }: { doc: DocNode }) {
  const makeId = headingIdMaker();

  const inline = (nodes: DocNode[] | undefined, key: string): ReactNode[] =>
    (nodes ?? []).map((node, index) => {
      const nodeKey = `${key}-${index}`;
      if (node.type === "text") return <Fragment key={nodeKey}>{withMarks(node.text ?? "", node.marks, nodeKey)}</Fragment>;
      if (node.type === "hardBreak") return <br key={nodeKey} />;
      return null;
    });

  const block = (node: DocNode, key: string): ReactNode => {
    const children = () => (node.content ?? []).map((child, index) => block(child, `${key}-${index}`));
    switch (node.type) {
      case "paragraph":
        return node.content?.length ? <p key={key}>{inline(node.content, key)}</p> : null;
      case "heading": {
        const id = makeId(inlineText(node).trim());
        return node.attrs?.level === 3 ? (
          <h3 key={key} id={id}>
            {inline(node.content, key)}
          </h3>
        ) : (
          <h2 key={key} id={id}>
            {inline(node.content, key)}
          </h2>
        );
      }
      case "bulletList":
        return <ul key={key}>{children()}</ul>;
      case "orderedList": {
        const start = Number(node.attrs?.start ?? 1);
        return (
          <ol key={key} start={start > 1 ? start : undefined}>
            {children()}
          </ol>
        );
      }
      case "listItem":
        return <li key={key}>{children()}</li>;
      case "blockquote":
        return <blockquote key={key}>{children()}</blockquote>;
      case "horizontalRule":
        return <hr key={key} />;
      case "image": {
        const src = node.attrs?.src;
        if (!imagePathFromUrl(src)) return null;
        const caption = typeof node.attrs?.title === "string" ? node.attrs.title.trim() : "";
        return (
          <figure key={key} className="pub-figure">
            {/* eslint-disable-next-line @next/next/no-img-element -- already resized WebP from our storage */}
            <img src={src as string} alt={typeof node.attrs?.alt === "string" ? node.attrs.alt : ""} loading="lazy" decoding="async" />
            {caption ? <figcaption>{caption}</figcaption> : null}
          </figure>
        );
      }
      case "callout": {
        const variant = isCalloutVariant(node.attrs?.variant) ? node.attrs.variant : "key";
        const Icon = CALLOUT_ICON[variant];
        return (
          <aside key={key} className="pub-callout" data-callout={variant} aria-label={CALLOUTS[variant].label}>
            <p className="pub-callout-title">
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {CALLOUTS[variant].label}
            </p>
            {children()}
          </aside>
        );
      }
      default:
        return null;
    }
  };

  return <div className="publication-prose">{(doc.content ?? []).map((node, index) => block(node, `b${index}`))}</div>;
}

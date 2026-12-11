"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Lightbulb,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  TriangleAlert,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { editorExtensions } from "@/components/admin/publications/editorExtensions";
import { blobName, loadImage, resizeImage } from "@/components/admin/publications/imageTools";
import { uploadPublicationImage } from "@/lib/publications/actions";
import { safeHref, type CalloutVariant, type DocNode } from "@/lib/publications/content";

type Panel = "link" | "image" | "imageDetails" | null;

const field = "h-10 w-full rounded-xl border border-[#c3d0dd] bg-white px-3 text-sm text-ocean-950 outline-none transition focus:border-ocean-700 focus:ring-4 focus:ring-ocean-100";

function ToolButton({ icon: Icon, label, active, disabled, onClick }: { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active ?? undefined}
      title={label}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-35 ${active ? "bg-ocean-800 text-white" : "text-ocean-900 hover:bg-ocean-100"}`}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}

function CalloutButton({ editor, variant, icon: Icon, label, tone, active }: { editor: Editor; variant: CalloutVariant; icon: LucideIcon; label: string; tone: string; active: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor.chain().focus().toggleCallout(variant).run()}
      aria-pressed={active}
      title={active ? `Remove the “${label}” box` : `Put the selection in a “${label}” box`}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ring-1 transition ${active ? `${tone} ring-current` : "text-ocean-900 ring-transparent hover:bg-ocean-100"}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

const IDLE = { h2: false, h3: false, paragraph: true, bold: false, italic: false, underline: false, bullet: false, ordered: false, quote: false, link: false, image: false, key: false, tip: false, warning: false, canUndo: false, canRedo: false, words: 0 };

const Divider = () => <span className="mx-1 h-6 w-px shrink-0 bg-[#dbe4ee]" aria-hidden="true" />;

/** The article writing area: a Word-like editor whose output is stored as structured content. */
export function RichTextEditor({ publicationId, initial, onChange, invalid, describedBy }: { publicationId: string; initial: DocNode; onChange: (doc: DocNode) => void; invalid?: boolean; describedBy?: string }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [linkValue, setLinkValue] = useState("");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: editorExtensions,
    content: initial,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "publication-prose min-h-[420px] px-5 py-6 outline-none sm:px-8",
        "aria-label": "Article text",
        "aria-multiline": "true",
        role: "textbox",
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        ...(invalid ? { "aria-invalid": "true" } : {}),
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getJSON() as DocNode),
  });

  // The toolbar's state; it only arrives after the first change, so start from a neutral default.
  const state =
    useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            h2: current.isActive("heading", { level: 2 }),
            h3: current.isActive("heading", { level: 3 }),
            paragraph: current.isActive("paragraph") && !current.isActive("callout"),
            bold: current.isActive("bold"),
            italic: current.isActive("italic"),
            underline: current.isActive("underline"),
            bullet: current.isActive("bulletList"),
            ordered: current.isActive("orderedList"),
            quote: current.isActive("blockquote"),
            link: current.isActive("link"),
            image: current.isActive("image"),
            key: current.isActive("callout", { variant: "key" }),
            tip: current.isActive("callout", { variant: "tip" }),
            warning: current.isActive("callout", { variant: "warning" }),
            canUndo: current.can().undo(),
            canRedo: current.can().redo(),
            words: (current.getText().match(/\S+/g) ?? []).length,
          }
        : null,
    }) ?? IDLE;

  if (!editor) {
    return <div className="min-h-[480px] animate-pulse rounded-2xl border border-[#dbe4ee] bg-white" aria-hidden="true" />;
  }

  const words = state === IDLE ? (editor.getText().match(/\S+/g) ?? []).length : state.words;

  const openPanel = (next: Panel) => {
    setMessage("");
    if (next === "link") setLinkValue((editor.getAttributes("link").href as string) ?? "");
    if (next === "image") {
      setAlt("");
      setCaption("");
    }
    if (next === "imageDetails") {
      const attrs = editor.getAttributes("image");
      setAlt((attrs.alt as string) ?? "");
      setCaption((attrs.title as string) ?? "");
    }
    setPanel((current) => (current === next ? null : next));
  };

  const applyLink = () => {
    const value = linkValue.trim();
    if (!value) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return setPanel(null);
    }
    const href = safeHref(/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(value) ? `https://${value}` : value);
    if (!href) return setMessage("Use a full web address (https://…), an email (mailto:…), a phone number (tel:…) or a page on this site (/services).");
    if (editor.state.selection.empty && !editor.isActive("link")) {
      editor.chain().focus().insertContent({ type: "text", text: value, marks: [{ type: "link", attrs: { href } }] }).run();
    } else editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    setPanel(null);
  };

  const insertImage = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return setMessage("Choose an image first.");
    if (alt.trim().length < 5) return setMessage("Describe the image in a few words, for people using screen readers.");
    setBusy(true);
    setMessage("");
    try {
      const loaded = await loadImage(file);
      if (typeof loaded === "string") return setMessage(loaded);
      const blob = await resizeImage(loaded, 1600);
      URL.revokeObjectURL(loaded.url);
      if (!blob) return setMessage("The image couldn't be prepared. Try another one.");
      const formData = new FormData();
      formData.append("image", blob, blobName(blob));
      const result = await uploadPublicationImage(publicationId, formData);
      if (!result.ok || !result.url) return setMessage(result.message ?? "The image couldn't be uploaded.");
      editor.chain().focus().setImage({ src: result.url, alt: alt.trim(), title: caption.trim() }).run();
      if (fileRef.current) fileRef.current.value = "";
      setPanel(null);
    } finally {
      setBusy(false);
    }
  };

  const saveImageDetails = () => {
    if (alt.trim().length < 5) return setMessage("Describe the image in a few words, for people using screen readers.");
    editor.chain().focus().updateAttributes("image", { alt: alt.trim(), title: caption.trim() }).run();
    setPanel(null);
  };

  return (
    <div className={`rounded-2xl border bg-white ${invalid ? "border-red-300 ring-4 ring-red-50" : "border-[#dbe4ee]"}`}>
      <div className="sticky top-[65px] z-20 rounded-t-2xl border-b border-[#dbe4ee] bg-white/95 backdrop-blur lg:top-0">
        <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 overflow-x-auto px-2 py-1.5 sm:flex-wrap sm:overflow-visible">
          <ToolButton icon={Pilcrow} label="Normal text" active={state.paragraph && !state.h2 && !state.h3} onClick={() => editor.chain().focus().setParagraph().run()} />
          <ToolButton icon={Heading2} label="Section heading" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
          <ToolButton icon={Heading3} label="Smaller heading" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
          <Divider />
          <ToolButton icon={Bold} label="Bold" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()} />
          <ToolButton icon={Italic} label="Italic" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()} />
          <ToolButton icon={Underline} label="Underline" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()} />
          <ToolButton icon={Link2} label="Link" active={state.link || panel === "link"} onClick={() => openPanel("link")} />
          <Divider />
          <ToolButton icon={List} label="Bulleted list" active={state.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()} />
          <ToolButton icon={ListOrdered} label="Numbered list" active={state.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
          <ToolButton icon={Quote} label="Quote" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
          <ToolButton icon={Minus} label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()} />
          <ToolButton icon={ImagePlus} label={state.image ? "Image description and caption" : "Add an image"} active={panel === "image" || panel === "imageDetails"} onClick={() => openPanel(state.image ? "imageDetails" : "image")} />
          <Divider />
          <CalloutButton editor={editor} variant="key" icon={ListChecks} label="Key points" tone="bg-[#eaf4ff] text-ocean-800" active={state.key} />
          <CalloutButton editor={editor} variant="tip" icon={Lightbulb} label="Tip" tone="bg-[#e8f7f1] text-[#16775a]" active={state.tip} />
          <CalloutButton editor={editor} variant="warning" icon={TriangleAlert} label="When to seek help" tone="bg-[#fff0ef] text-[#b42318]" active={state.warning} />
          <Divider />
          <ToolButton icon={Undo2} label="Undo" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()} />
          <ToolButton icon={Redo2} label="Redo" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()} />
        </div>

        {panel ? (
          <div className="border-t border-[#dbe4ee] bg-[#f7fbff] px-4 py-3" role="group" aria-label={panel === "link" ? "Link" : "Image"}>
            {panel === "link" ? (
              <form
                className="flex flex-col gap-2 sm:flex-row sm:items-center"
                onSubmit={(event) => {
                  event.preventDefault();
                  applyLink();
                }}
              >
                <label htmlFor="pub-link" className="text-sm font-semibold text-ocean-950 sm:shrink-0">
                  Link to
                </label>
                <input id="pub-link" autoFocus value={linkValue} onChange={(event) => setLinkValue(event.target.value)} placeholder="https://… or /services" className={field} />
                <div className="flex gap-2">
                  <button type="submit" className="glass-blue-button rounded-full px-4 py-2 text-sm font-semibold">
                    {linkValue.trim() ? "Apply" : "Remove link"}
                  </button>
                  <button type="button" onClick={() => setPanel(null)} className="rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {panel === "image" ? (
                  <div className="sm:col-span-2">
                    <label htmlFor="pub-image-file" className="text-sm font-semibold text-ocean-950">
                      Image
                    </label>
                    <input id="pub-image-file" ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="mt-1.5 block w-full text-sm text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-ocean-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ocean-800" />
                  </div>
                ) : null}
                <div>
                  <label htmlFor="pub-image-alt" className="text-sm font-semibold text-ocean-950">
                    Description <span className="font-normal text-ink-muted">(read aloud by screen readers)</span>
                  </label>
                  <input id="pub-image-alt" value={alt} maxLength={200} onChange={(event) => setAlt(event.target.value)} placeholder="A nurse fitting a CPAP mask" className={`mt-1.5 ${field}`} />
                </div>
                <div>
                  <label htmlFor="pub-image-caption" className="text-sm font-semibold text-ocean-950">
                    Caption <span className="font-normal text-ink-muted">(optional, shown under it)</span>
                  </label>
                  <input id="pub-image-caption" value={caption} maxLength={300} onChange={(event) => setCaption(event.target.value)} className={`mt-1.5 ${field}`} />
                </div>
                <div className="flex gap-2 sm:col-span-2">
                  <button type="button" disabled={busy} onClick={panel === "image" ? insertImage : saveImageDetails} className="glass-blue-button rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
                    {busy ? "Uploading..." : panel === "image" ? "Insert image" : "Save"}
                  </button>
                  {panel === "imageDetails" ? (
                    <button type="button" onClick={() => (editor.chain().focus().deleteSelection().run(), setPanel(null))} className="rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700">
                      Remove image
                    </button>
                  ) : null}
                  <button type="button" onClick={() => setPanel(null)} className="rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800">
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {message ? (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {message}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <EditorContent editor={editor} />
      <p className="border-t border-[#eef3f8] px-5 py-2.5 text-xs text-ink-muted sm:px-8" aria-live="polite">
        {words} words · about {Math.max(1, Math.round(words / 200))} min read
      </p>
    </div>
  );
}

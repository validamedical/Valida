"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ImagePlus, Minus, Plus, Trash2 } from "lucide-react";
import { blobName, canvasToBlob, loadImage, type LoadedImage } from "@/components/admin/publications/imageTools";
import { uploadPublicationImage } from "@/lib/publications/actions";

const STAGE_W = 288;
const STAGE_H = 162; // 16:9, the shape of cards and link previews
const OUT_W = 1600;
const OUT_H = 900;
const MAX_ZOOM = 4;

type View = { zoom: number; x: number; y: number };

function clampView(source: LoadedImage, view: View): View {
  const base = Math.max(STAGE_W / source.width, STAGE_H / source.height);
  const zoom = Math.min(MAX_ZOOM, Math.max(1, view.zoom));
  const maxX = (source.width * base * zoom - STAGE_W) / 2;
  const maxY = (source.height * base * zoom - STAGE_H) / 2;
  return { zoom, x: Math.min(maxX, Math.max(-maxX, view.x)), y: Math.min(maxY, Math.max(-maxY, view.y)) };
}

async function cropToBlob(source: LoadedImage, view: View) {
  const scale = Math.max(STAGE_W / source.width, STAGE_H / source.height) * view.zoom;
  const left = STAGE_W / 2 + view.x - (source.width * scale) / 2;
  const top = STAGE_H / 2 + view.y - (source.height * scale) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.imageSmoothingQuality = "high";
  context.drawImage(source.img, -left / scale, -top / scale, STAGE_W / scale, STAGE_H / scale, 0, 0, OUT_W, OUT_H);
  return canvasToBlob(canvas);
}

/** The article's wide cover image, cropped in the browser to 16:9 before upload. */
export function CoverImagePicker({ publicationId, url, onChange }: { publicationId: string; url: string | null; onChange: (value: { path: string; url: string } | null) => void }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);

  const update = useCallback((next: (current: View) => View) => setView((current) => (source ? clampView(source, next(current)) : current)), [source]);
  const zoomTo = useCallback((zoom: number) => update((current) => ({ zoom, x: current.x * (zoom / current.zoom), y: current.y * (zoom / current.zoom) })), [update]);

  const close = useCallback(() => {
    setSource((current) => {
      if (current) URL.revokeObjectURL(current.url);
      return null;
    });
    if (fileRef.current) fileRef.current.value = "";
  }, []);
  useEffect(() => () => close(), [close]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !source) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setView((current) => {
        const zoom = current.zoom * Math.exp(-event.deltaY * 0.0015);
        return clampView(source, { zoom, x: current.x * (zoom / current.zoom), y: current.y * (zoom / current.zoom) });
      });
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [source]);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    const loaded = await loadImage(file);
    if (typeof loaded === "string") return setMessage(loaded);
    setMessage("");
    setSource(loaded);
    setView({ zoom: 1, x: 0, y: 0 });
  };

  const onPointerDown = (event: React.PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: view.zoom };
    }
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      zoomTo(pinch.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.distance));
    } else if (pointers.current.size === 1) {
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      update((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
    }
  };
  const onPointerUp = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 40 : 10;
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[event.key]) {
      event.preventDefault();
      const [dx, dy] = moves[event.key];
      update((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
    } else if (event.key === "+" || event.key === "=") zoomTo(view.zoom + 0.1);
    else if (event.key === "-") zoomTo(view.zoom - 0.1);
  };

  const save = () => {
    if (!source) return;
    startTransition(async () => {
      const blob = await cropToBlob(source, view);
      if (!blob) return setMessage("The image couldn't be prepared. Try another one.");
      const formData = new FormData();
      formData.append("image", blob, blobName(blob));
      const result = await uploadPublicationImage(publicationId, formData);
      if (!result.ok || !result.path || !result.url) return setMessage(result.message ?? "The image couldn't be uploaded.");
      onChange({ path: result.path, url: result.url });
      close();
    });
  };

  const scale = source ? Math.max(STAGE_W / source.width, STAGE_H / source.height) * view.zoom : 1;

  return (
    <div>
      {source ? (
        <div className="rounded-2xl border border-ocean-200 bg-ocean-50/50 p-4" role="group" aria-label="Crop the cover image">
          <p className="text-sm font-semibold text-ocean-950">Position the cover</p>
          <p className="mt-0.5 text-xs leading-5 text-ink-muted">Drag to move it and zoom to frame it. This wide shape is used on cards, the article page and WhatsApp previews.</p>
          <div
            ref={stageRef}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            aria-label="Cover crop area. Use arrow keys to move and plus or minus to zoom."
            className="relative mx-auto mt-4 cursor-grab touch-none select-none overflow-hidden rounded-xl bg-[#0b1f31] outline-none ring-2 ring-white focus-visible:ring-4 focus-visible:ring-ocean-300 active:cursor-grabbing"
            style={{ width: STAGE_W, height: STAGE_H }}
            data-cover-stage
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file */}
            <img
              src={source.url}
              alt=""
              draggable={false}
              className="pointer-events-none absolute max-w-none"
              style={{ width: source.width * scale, height: source.height * scale, left: STAGE_W / 2 + view.x - (source.width * scale) / 2, top: STAGE_H / 2 + view.y - (source.height * scale) / 2 }}
            />
          </div>
          <div className="mx-auto mt-4 flex max-w-[288px] items-center gap-3">
            <button type="button" onClick={() => zoomTo(view.zoom - 0.2)} aria-label="Zoom out" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c3d0dd] bg-white text-ocean-800">
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={view.zoom} onChange={(event) => zoomTo(Number(event.target.value))} aria-label="Zoom" className="h-1.5 w-full cursor-pointer accent-[#2d7fd8]" />
            <button type="button" onClick={() => zoomTo(view.zoom + 0.2)} aria-label="Zoom in" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c3d0dd] bg-white text-ocean-800">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={save} disabled={pending} className="glass-blue-button inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-70">
              {pending ? "Uploading..." : "Use this cover"}
            </button>
            <button type="button" onClick={close} disabled={pending} className="rounded-full border border-[#c3d0dd] bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
              Cancel
            </button>
          </div>
        </div>
      ) : url ? (
        <div className="overflow-hidden rounded-2xl border border-[#dbe4ee]">
          {/* eslint-disable-next-line @next/next/no-img-element -- uploaded cover preview */}
          <img src={url} alt="" className="aspect-video w-full object-cover" data-cover-preview />
          <div className="flex flex-wrap gap-2 bg-white p-3">
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              Change cover
            </button>
            <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-500">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#c3d0dd] bg-[#f7fbff] text-ocean-800 transition hover:border-ocean-700 hover:bg-ocean-50"
        >
          <ImagePlus className="h-7 w-7" aria-hidden="true" />
          <span className="text-sm font-semibold">Add a cover image</span>
          <span className="px-6 text-center text-xs text-ink-muted">A wide photo works best. You can crop it next.</span>
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Choose a cover image" onChange={(event) => choose(event.target.files?.[0])} />
      {message ? (
        <p role="alert" className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {message}
        </p>
      ) : null}
    </div>
  );
}

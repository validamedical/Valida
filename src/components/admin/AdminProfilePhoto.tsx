"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Camera, Minus, Plus, Trash2 } from "lucide-react";
import { StaffAvatar } from "@/components/admin/StaffAvatar";
import { removeAvatar, updateAvatar, type ProfileState } from "@/lib/admin/profile";

const STAGE = 272; // on-screen crop square, px
const OUTPUT = 512; // saved photo, px square
const MAX_ZOOM = 4;

type Source = { img: HTMLImageElement; url: string; width: number; height: number };
type View = { zoom: number; x: number; y: number };

/** Keep the photo covering the whole crop circle's square: no empty edges. */
function clampView(source: Source, view: View): View {
  const base = Math.max(STAGE / source.width, STAGE / source.height);
  const zoom = Math.min(MAX_ZOOM, Math.max(1, view.zoom));
  const maxX = (source.width * base * zoom - STAGE) / 2;
  const maxY = (source.height * base * zoom - STAGE) / 2;
  return { zoom, x: Math.min(maxX, Math.max(-maxX, view.x)), y: Math.min(maxY, Math.max(-maxY, view.y)) };
}

async function cropToBlob(source: Source, view: View): Promise<Blob | null> {
  const scale = Math.max(STAGE / source.width, STAGE / source.height) * view.zoom;
  const left = STAGE / 2 + view.x - (source.width * scale) / 2;
  const top = STAGE / 2 + view.y - (source.height * scale) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT;
  canvas.height = OUTPUT;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.imageSmoothingQuality = "high";
  context.drawImage(source.img, -left / scale, -top / scale, STAGE / scale, STAGE / scale, 0, 0, OUTPUT, OUTPUT);
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
  const webp = await encode("image/webp");
  // Some browsers can't encode WebP and quietly return PNG; JPEG is smaller then.
  return webp?.type === "image/webp" ? webp : encode("image/jpeg");
}

/** Profile photo with an in-browser square crop (shown as a circle). */
export function AdminProfilePhoto({ name, url }: { name: string; url: string | null }) {
  const [source, setSource] = useState<Source | null>(null);
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 });
  const [state, setState] = useState<ProfileState>({});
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

  const choose = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setState({ message: "Choose an image file (JPG, PNG or WebP)." });
    if (file.size > 20 * 1024 * 1024) return setState({ message: "That image is over 20 MB. Choose a smaller one." });
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.src = objectUrl;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(objectUrl);
      return setState({ message: "That image couldn't be opened. Try a JPG or PNG." });
    }
    setState({});
    setSource({ img, url: objectUrl, width: img.naturalWidth, height: img.naturalHeight });
    setView({ zoom: 1, x: 0, y: 0 });
  };

  // Mouse-wheel / trackpad zoom without scrolling the page.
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

  useEffect(() => () => close(), [close]);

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
      if (!blob) return setState({ message: "The photo couldn't be prepared. Try another image." });
      const formData = new FormData();
      formData.append("photo", blob, blob.type === "image/webp" ? "avatar.webp" : "avatar.jpg");
      const result = await updateAvatar(formData);
      setState(result);
      if (result.ok) close();
    });
  };

  const remove = () => startTransition(async () => setState(await removeAvatar()));

  const scale = source ? Math.max(STAGE / source.width, STAGE / source.height) * view.zoom : 1;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <StaffAvatar name={name} url={url} size={76} className="bg-ocean-100 text-ocean-800 ring-4 ring-ocean-50" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={pending} className="inline-flex items-center gap-2 rounded-full border border-[#c3d0dd] bg-white px-4 py-2 text-sm font-semibold text-ocean-800 transition hover:border-ocean-700 disabled:opacity-60">
            <Camera className="h-4 w-4" aria-hidden="true" />
            {url ? "Change photo" : "Add photo"}
          </button>
          {url ? (
            <button type="button" onClick={remove} disabled={pending} className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-500 disabled:opacity-60">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          ) : null}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className="sr-only" tabIndex={-1} aria-label="Choose a profile photo" onChange={(event) => choose(event.target.files?.[0])} />
      </div>

      {source ? (
        <div className="mt-5 rounded-2xl border border-ocean-200 bg-ocean-50/50 p-4" role="group" aria-label="Crop your photo">
          <p className="text-sm font-semibold text-ocean-950">Position your photo</p>
          <p className="mt-0.5 text-xs leading-5 text-ink-muted">Drag to move it, and zoom so your face fills the circle. Arrow keys and + / − work too.</p>
          <div
            ref={stageRef}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            aria-label="Photo crop area. Use arrow keys to move and plus or minus to zoom."
            className="relative mx-auto mt-4 cursor-grab touch-none select-none overflow-hidden rounded-2xl bg-[#0b1f31] outline-none focus-visible:ring-4 focus-visible:ring-ocean-300 active:cursor-grabbing"
            style={{ width: STAGE, height: STAGE }}
            data-crop-stage
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file */}
            <img
              src={source.url}
              alt=""
              draggable={false}
              className="pointer-events-none absolute max-w-none"
              style={{
                width: source.width * scale,
                height: source.height * scale,
                left: STAGE / 2 + view.x - (source.width * scale) / 2,
                top: STAGE / 2 + view.y - (source.height * scale) / 2,
              }}
            />
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgba(11,31,49,0.55)] ring-2 ring-white/80" aria-hidden="true" />
          </div>
          <div className="mx-auto mt-4 flex max-w-[272px] items-center gap-3">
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
              {pending ? "Saving..." : "Save photo"}
            </button>
            <button type="button" onClick={close} disabled={pending} className="rounded-full border border-[#c3d0dd] bg-white px-5 py-2.5 text-sm font-semibold text-ocean-800 hover:border-ocean-700">
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={`mt-3 rounded-xl border px-3 py-2 text-sm ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

type ShowcaseControlsProps = {
  label: string;
  stopped: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  tone?: "dark" | "light";
};

/** Previous, pause/play and next for a rotating showcase. */
export function ShowcaseControls({ label, stopped, onPrevious, onNext, onTogglePlay, tone = "dark" }: ShowcaseControlsProps) {
  const button =
    tone === "dark"
      ? "border-white/25 bg-white/10 text-white hover:bg-white hover:text-ocean-950 focus-visible:ring-white"
      : "border-[#c3d0dd] bg-white text-ocean-800 hover:border-ocean-700 hover:bg-ocean-700 hover:text-white focus-visible:ring-ocean-600";
  const base = `inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 ${button}`;

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button type="button" onClick={onPrevious} aria-label={`Previous ${label}`} className={base}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button type="button" onClick={onTogglePlay} aria-label={stopped ? `Play ${label} rotation` : `Pause ${label} rotation`} className={base}>
        {stopped ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
      <button type="button" onClick={onNext} aria-label={`Next ${label}`} className={base}>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

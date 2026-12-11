import Image from "next/image";
import { initialsOf } from "@/lib/admin/avatar";

/** Round profile photo, or initials when there's no photo. Safe in server and client components. */
export function StaffAvatar({ name, url, size = 40, className = "bg-ocean-100 text-ocean-800", muted = false }: { name: string; url: string | null; size?: number; className?: string; muted?: boolean }) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ${className} ${muted ? "opacity-60 grayscale" : ""}`}
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.34)) }}
      aria-hidden="true"
    >
      {url ? <Image src={url} alt="" fill sizes={`${size * 2}px`} className="object-cover" /> : initialsOf(name)}
    </span>
  );
}

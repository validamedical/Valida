import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-5xl px-6 py-6 text-xs text-stone-500">
        © {new Date().getFullYear()} {siteConfig.name}
      </div>
    </footer>
  );
}

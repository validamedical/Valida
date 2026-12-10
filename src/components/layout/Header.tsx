import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Header() {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center px-6">
        <Link href="/" className="text-sm font-semibold text-accent transition-colors hover:text-accent-hover">
          {siteConfig.name}
        </Link>
      </div>
    </header>
  );
}

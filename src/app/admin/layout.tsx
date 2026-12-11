import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Staff admin", template: "%s | Staff admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh flex-1 bg-ocean-50/60">{children}</div>;
}

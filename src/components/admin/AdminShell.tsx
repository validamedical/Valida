"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRoundCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "@/lib/admin/actions";
import { SIDEBAR_COOKIE } from "@/components/admin/sidebarCookie";
import { AdminLive, type LiveStatus } from "@/components/admin/AdminLive";
import { StaffAvatar } from "@/components/admin/StaffAvatar";

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: number };
type Person = { greeting: string; firstName: string; fullName: string; avatarUrl: string | null; roleLabel: string };

const LIVE_TEXT: Record<LiveStatus, string> = { live: "Live updates on", connecting: "Connecting live updates", offline: "Live updates paused" };
const LIVE_DOT: Record<LiveStatus, string> = { live: "bg-emerald-400", connecting: "bg-amber-300", offline: "bg-red-400" };
type Counts = { orders: number; enquiries: number; referrals: number; reviews: number };

const isActive = (pathname: string, href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

function Brand({ collapsed, dark }: { collapsed?: boolean; dark?: boolean }) {
  return (
    <Link href="/admin" className="flex min-w-0 items-center gap-3" aria-label="Valida Medical admin dashboard">
      <span className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white ${dark ? "border-white/30" : "border-ocean-300"}`}>
        <Image src="/logo-mark.svg" alt="" fill className="object-contain p-1" priority aria-hidden="true" />
      </span>
      {collapsed ? null : (
        <span className="min-w-0">
          <span className={`block font-display text-xl italic leading-none ${dark ? "text-white" : "text-ocean-950"}`}>Valida</span>
          <span className={`mt-1 block text-xs ${dark ? "text-white/60" : "text-ink-muted"}`}>Medical admin</span>
        </span>
      )}
    </Link>
  );
}

function SidebarBody({ nav, person, collapsed, pathname, live, onNavigate }: { nav: NavItem[]; person: Person; collapsed: boolean; pathname: string; live: LiveStatus; onNavigate?: () => void }) {
  const linkClass = (active: boolean) =>
    `group relative flex items-center rounded-xl text-sm font-semibold transition ${collapsed ? "h-11 w-11 justify-center" : "gap-3 px-3 py-2.5"} ${
      active ? "bg-ocean-700 text-white shadow-[0_8px_20px_rgba(45,127,216,0.25)]" : "text-white/75 hover:bg-white/10 hover:text-white"
    }`;
  const account = isActive(pathname, "/admin/account");

  return (
    <>
      <div className={`mt-7 flex items-center gap-3 border-b border-white/15 pb-5 ${collapsed ? "justify-center" : "px-1"}`}>
        <Link href="/admin/account" onClick={onNavigate} title={collapsed ? `${person.firstName} · ${person.roleLabel} · ${LIVE_TEXT[live]}` : "Your profile"} className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <StaffAvatar name={person.fullName} url={person.avatarUrl} size={40} className="bg-ocean-500 text-white ring-2 ring-white/20" />
          <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#102b43] ${LIVE_DOT[live]}`} aria-hidden="true" />
          <span className="sr-only">Your profile</span>
        </Link>
        {collapsed ? null : (
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {person.greeting}, {person.firstName}
            </span>
            <span className="mt-0.5 block truncate text-xs text-white/60">
              {person.roleLabel} · <span data-live-status={live}>{LIVE_TEXT[live]}</span>
            </span>
          </span>
        )}
      </div>

      <nav aria-label="Admin" className={`mt-5 flex flex-col gap-1 ${collapsed ? "items-center" : ""}`}>
        {nav.map(({ href, label, icon: Icon, badge }) => {
          const active = isActive(pathname, href);
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={collapsed ? label : undefined} className={linkClass(active)}>
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {collapsed ? (
                <>
                  <span className="sr-only">{label}</span>
                  {badge ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#7cc4ff]" aria-hidden="true" /> : null}
                </>
              ) : (
                <>
                  <span className="flex-1">{label}</span>
                  {badge ? (
                    <span className={`min-w-6 rounded-full px-2 py-0.5 text-center text-xs ${active ? "bg-white/20" : "bg-white/10 text-white/85"}`}>
                      {badge}
                      <span className="sr-only"> open</span>
                    </span>
                  ) : null}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={`mt-auto flex flex-col gap-1 border-t border-white/15 pt-4 ${collapsed ? "items-center" : ""}`}>
        <Link href="/admin/account" onClick={onNavigate} aria-current={account ? "page" : undefined} title={collapsed ? "Account" : undefined} className={linkClass(account)}>
          <Settings className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {collapsed ? <span className="sr-only">Account</span> : <span className="flex-1">Account</span>}
        </Link>
        <form action={signOut} className={collapsed ? "" : "w-full"}>
          <button type="submit" title={collapsed ? "Sign out" : undefined} className={`${linkClass(false)} ${collapsed ? "" : "w-full text-left"}`}>
            <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            {collapsed ? <span className="sr-only">Sign out</span> : "Sign out"}
          </button>
        </form>
      </div>
    </>
  );
}

/** The admin area's frame: a collapsible sidebar on laptops, and a top bar with a slide-out menu on phones and tablets. */
export function AdminShell({ person, counts, initialCollapsed, children }: { person: Person; counts: Counts; initialCollapsed: boolean; children: React.ReactNode }) {
  const pathname = usePathname() ?? "/admin";
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [live, setLive] = useState<LiveStatus>("connecting");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const nav: NavItem[] = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: ClipboardList, badge: counts.orders },
    { href: "/admin/enquiries", label: "Enquiries", icon: Mail, badge: counts.enquiries },
    { href: "/admin/referrals", label: "Referrals", icon: UserRoundCheck, badge: counts.referrals },
    { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote, badge: counts.reviews },
    { href: "/admin/publications", label: "Publications", icon: BookOpenText },
  ];
  const current = [...nav, { href: "/admin/account", label: "Account" }].find((item) => isActive(pathname, item.href));

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "open"}; path=/admin; max-age=31536000; samesite=lax`;
  };

  // While the phone menu is open: Escape closes it and the page behind doesn't scroll.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setDrawerOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-svh bg-[#f7fbff] text-ocean-950">
      {/* Laptop and up: fixed sidebar that folds to icons. */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col bg-[#102b43] py-5 text-white transition-[width] duration-200 lg:flex ${collapsed ? "w-20 items-center px-3" : "w-64 px-4"}`}
        aria-label="Admin sidebar"
      >
        <div className={`flex items-center ${collapsed ? "flex-col gap-4" : "justify-between gap-2 px-1"}`}>
          <Brand collapsed={collapsed} dark />
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" /> : <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>
        </div>
        <SidebarBody nav={nav} person={person} collapsed={collapsed} pathname={pathname} live={live} />
      </aside>

      {/* Phones and tablets: top bar plus slide-out menu. */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#dbe7f1] bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="admin-drawer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c3d0dd] text-ocean-800 transition hover:border-ocean-700"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Brand />
        </div>
        <span className="truncate text-sm font-semibold text-ocean-800">{current?.label}</span>
      </header>

      <div className={`fixed inset-0 z-40 lg:hidden ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
        <button
          type="button"
          tabIndex={drawerOpen ? 0 : -1}
          aria-label="Close menu"
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-[#0b1f31]/50 transition-opacity duration-200 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
        />
        <div
          id="admin-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
          inert={!drawerOpen}
          className={`absolute inset-y-0 left-0 flex w-[min(18rem,85vw)] flex-col overflow-y-auto bg-[#102b43] px-4 py-5 text-white shadow-2xl transition-transform duration-200 ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <Brand dark />
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="flex h-9 w-9 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <SidebarBody nav={nav} person={person} collapsed={false} pathname={pathname} live={live} onNavigate={() => setDrawerOpen(false)} />
        </div>
      </div>

      <div className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-20" : "lg:pl-64"}`}>
        <main className="mx-auto max-w-[1480px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10">{children}</main>
        <AdminLive onStatus={setLive} />
      </div>
    </div>
  );
}

import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin/AdminShell";
import { SIDEBAR_COOKIE } from "@/components/admin/sidebarCookie";
import { getOpenCounts } from "@/lib/admin/dashboard";
import { requireStaff, roleLabel } from "@/lib/admin/staffSession";

const greeting = (date: Date) => {
  const hour = Number(new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", hour: "2-digit", hour12: false }).format(date));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff({ allowPasswordSetup: true });
  const [counts, cookieStore] = await Promise.all([getOpenCounts(), cookies()]);
  const words = staff.fullName.trim().split(/\s+/).filter(Boolean);
  const person = {
    greeting: greeting(new Date()),
    firstName: words[0] || staff.username || "there",
    fullName: staff.fullName,
    avatarUrl: staff.avatarUrl,
    roleLabel: roleLabel(staff.role),
  };

  return (
    <AdminShell person={person} counts={counts} initialCollapsed={cookieStore.get(SIDEBAR_COOKIE)?.value === "collapsed"}>
      {children}
    </AdminShell>
  );
}

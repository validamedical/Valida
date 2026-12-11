import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getStaff } from "@/lib/admin/staffSession";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  if (await getStaff()) redirect("/admin");
  return (
    <div className="relative isolate min-h-svh overflow-hidden bg-ocean-50/60">
      <div className="pointer-events-none absolute -left-36 top-10 -z-10 h-96 w-96 rounded-full bg-ocean-200/60 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-44 -right-20 -z-10 h-[30rem] w-[30rem] rounded-full bg-ocean-100 blur-3xl" aria-hidden="true" />

      <div className="mx-auto flex min-h-svh max-w-2xl items-center justify-center px-5 py-12 sm:px-10 sm:py-20 lg:px-12 lg:py-24">
        <AdminLoginForm />
      </div>
    </div>
  );
}

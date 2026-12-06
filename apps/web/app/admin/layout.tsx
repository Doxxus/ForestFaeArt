import Link from "next/link";
import type { ReactNode } from "react";
import { DesktopNav, MobileNav } from "@/components/admin-nav";
import { HelpDrawer } from "@/components/help-drawer";
import { navFor } from "@/lib/admin-nav";
import { requireUser } from "@/lib/session";
import { signOutAction } from "./actions";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const items = navFor(user.role === "ADMIN" ? "ADMIN" : "STAFF");
  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-stone bg-forest text-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="inline-block py-2 font-display text-xl text-champagne">
            Forest Fae Folk Art
          </Link>
          <DesktopNav items={items} />
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-champagne sm:inline">
              {user.name} ({user.role === "ADMIN" ? "Administrator" : "Staff"})
            </span>
            <HelpDrawer />
            <form action={signOutAction}>
              <button type="submit" className="min-h-10 rounded-lg px-3 text-cream hover:bg-moss">
                Sign out
              </button>
            </form>
          </div>
          <MobileNav items={items} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}

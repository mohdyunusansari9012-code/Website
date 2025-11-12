import Link from "next/link";
import { ReactNode } from "react";
import { LogoutButton } from "../logout-button";
import { AdminNavTabs } from "../nav-tabs";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 text-xs font-bold uppercase text-white">
              VPS
            </span>
            OrbitCloud Admin
          </Link>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>24x7 support: </span>
            <a href="mailto:support@orbitcloud.in" className="font-medium text-white">
              support@orbitcloud.in
            </a>
          </div>
        </div>
      </header>
      <div className="border-b border-white/10 bg-slate-950/80">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <AdminNavTabs />
          <LogoutButton />
        </div>
      </div>
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

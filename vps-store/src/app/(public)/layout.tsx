import type { ReactNode } from "react";
import Link from "next/link";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 text-sm font-bold uppercase text-white">
              VPS
            </span>
            <span>OrbitCloud</span>
          </Link>
          <nav className="hidden gap-6 text-sm font-medium sm:flex">
            <a href="#plans" className="transition hover:text-white/80">
              Plans
            </a>
            <a href="#features" className="transition hover:text-white/80">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-white/80">
              How it works
            </a>
            <a href="#support" className="transition hover:text-white/80">
              Support
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/checkout"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold transition hover:border-white/40 hover:bg-white/10"
            >
              Deploy Now
            </Link>
            <Link
              href="/admin"
              className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white/90 sm:block"
            >
              Admin
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer id="support" className="border-t border-white/10 bg-slate-950/90">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-lg font-semibold">Need help with migrations or custom setup?</h3>
            <p className="text-sm text-slate-300">
              Our engineers are online 24x7 on chat, WhatsApp and phone. Average response time under 8
              minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="mailto:support@orbitcloud.in"
              className="rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
            >
              support@orbitcloud.in
            </a>
            <a
              href="https://wa.me/919999999999"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              WhatsApp now
            </a>
          </div>
        </div>
        <div className="border-t border-white/5">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} OrbitCloud Infra. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#plans" className="transition hover:text-white">
                Pricing
              </a>
              <a href="#faq" className="transition hover:text-white">
                FAQ
              </a>
              <a href="/admin" className="transition hover:text-white">
                Admin Login
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

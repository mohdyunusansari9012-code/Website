import Link from "next/link";
import { AdminLoginForm } from "./login-form";

export const metadata = {
  title: "Admin Login | OrbitCloud VPS",
  description: "Securely access the OrbitCloud VPS admin panel.",
};

type LoginPageProps = {
  searchParams?: {
    redirect?: string;
  };
};

export default function AdminLoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12 text-slate-100 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 p-8 shadow-2xl shadow-indigo-500/20">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-sm font-bold uppercase text-white">
            VPS
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-white">Admin Console</h1>
            <p className="text-xs text-slate-400">Sign in with your secure admin credentials.</p>
          </div>
        </div>
        <AdminLoginForm redirectPath={searchParams?.redirect} />
        <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
          <Link href="/" className="hover:text-white">
            ← Back to website
          </Link>
          <a href="mailto:support@orbitcloud.in" className="font-semibold text-white hover:text-white/90">
            Need access?
          </a>
        </div>
      </div>
      <p className="mt-6 text-xs text-slate-500">
        Protected area. All actions are logged with IP address, user agent, and timestamp.
      </p>
    </div>
  );
}

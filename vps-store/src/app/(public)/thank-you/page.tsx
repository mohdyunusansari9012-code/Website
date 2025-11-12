import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINRFromRupees } from "@/lib/format";

export const metadata: Metadata = {
  title: "Payment Successful | OrbitCloud VPS",
  description: "Your OrbitCloud VPS order has been received.",
};

type ThankYouPageProps = {
  searchParams?: {
    order?: string;
  };
};

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const orderId = searchParams?.order;

  if (!orderId) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center">
          <h1 className="text-2xl font-semibold text-white">We could not find that order.</h1>
          <p className="mt-3 text-sm text-slate-300">
            Please check the link you followed or contact our support team for assistance.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white/90"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      plan: true,
    },
  });

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center">
          <h1 className="text-2xl font-semibold text-white">Order not found</h1>
          <p className="mt-3 text-sm text-slate-300">
            The order you are looking for does not exist or may have expired.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white/90"
          >
            View Plans
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950/90 py-12 sm:py-20">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/10 bg-gradient-to-br from-emerald-500/20 via-slate-950 to-slate-950 p-10 shadow-2xl shadow-emerald-600/20">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-lg font-semibold text-slate-900">
              ✓
            </span>
            <div>
              <h1 className="text-2xl font-semibold text-white">Payment received</h1>
              <p className="text-sm text-emerald-100">
                Thanks {order.customerName.split(" ")[0]}, your VPS will be ready in under 2 minutes.
              </p>
            </div>
          </div>

          <dl className="mt-10 grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-300">Order ID</dt>
              <dd className="mt-2 text-sm text-white">{order.id}</dd>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-300">Placed on</dt>
              <dd className="mt-2 text-sm text-white">{formatDate(order.createdAt)}</dd>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-300">Plan</dt>
              <dd className="mt-2 text-sm text-white">
                {order.plan.name} · {order.billingCycle === "MONTHLY" ? "Monthly" : "Yearly"}
              </dd>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-300">Amount</dt>
              <dd className="mt-2 text-sm text-white">{formatINRFromRupees(order.amount)}</dd>
            </div>
          </dl>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-slate-200">
            <h2 className="text-base font-semibold text-white">What happens next?</h2>
            <ul className="mt-3 space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>
                  Provisioning details are being emailed to <span className="font-semibold">{order.customerEmail}</span>{" "}
                  and shared on WhatsApp at <span className="font-semibold">{order.customerPhone}</span>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>
                  You will receive panel login, root credentials, and onboarding checklist. Support is available 24x7.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>
                  Need any customization or migrations? Reply to the confirmation email and our SRE team will assist you.
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
            >
              Back to dashboard
            </Link>
            <Link
              href="mailto:support@orbitcloud.in"
              className="inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-white/90"
            >
              Need immediate help?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

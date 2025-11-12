import { prisma } from "@/lib/prisma";
import { formatINRFromRupees, formatDate } from "@/lib/format";

async function getDashboardMetrics() {
  const [totalPlans, activePlans, orders, paidOrders, recentOrders] = await Promise.all([
    prisma.plan.count(),
    prisma.plan.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { plan: true },
    }),
  ]);

  const totalRevenue = await prisma.order.aggregate({
    where: { status: "PAID" },
    _sum: { amount: true },
  });

  return {
    totalPlans,
    activePlans,
    orders,
    paidOrders,
    totalRevenue: totalRevenue._sum.amount ?? 0,
    recentOrders,
  };
}

export default async function AdminOverviewPage() {
  const metrics = await getDashboardMetrics();

  return (
    <div className="space-y-10 text-slate-100">
      <section>
        <h1 className="text-3xl font-bold text-white">Welcome back 👋</h1>
        <p className="mt-2 text-sm text-slate-400">
          Track live payments, provisioning status, and plan performance. Razorpay settlements sync every 5
          minutes.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total revenue (paid)</p>
          <p className="mt-4 text-2xl font-semibold text-white">
            {formatINRFromRupees(metrics.totalRevenue)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Razorpay fees auto-adjusted in reconciliation exports.
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Orders</p>
          <p className="mt-4 text-2xl font-semibold text-white">{metrics.orders}</p>
          <p className="mt-2 text-xs text-slate-400">{metrics.paidOrders} marked as paid</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Plans live</p>
          <p className="mt-4 text-2xl font-semibold text-white">{metrics.activePlans}</p>
          <p className="mt-2 text-xs text-slate-400">
            {metrics.totalPlans - metrics.activePlans} currently paused.
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Automation health</p>
          <p className="mt-4 text-2xl font-semibold text-white">All systems</p>
          <p className="mt-2 text-xs text-emerald-300">Provisioning · UPI callbacks · Webhooks</p>
        </div>
      </section>

      <section className="rounded-[32px] border border-white/10 bg-white/5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Recent orders</h2>
            <p className="text-xs text-slate-400">
              Latest Razorpay orders synced with provisioning queue.
            </p>
          </div>
        </div>
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/5">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {metrics.recentOrders.map((order) => (
                <tr key={order.id} className="bg-transparent transition hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{order.customerName}</div>
                    <div className="text-xs text-slate-400">{order.customerEmail}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{order.plan.name}</div>
                    <div className="text-xs text-slate-400">
                      {order.billingCycle === "MONTHLY" ? "Monthly" : "Yearly"}
                    </div>
                  </td>
                  <td className="px-4 py-3">{formatINRFromRupees(order.amount)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        order.status === "PAID"
                          ? "bg-emerald-500/20 text-emerald-200"
                          : order.status === "PENDING"
                            ? "bg-amber-500/20 text-amber-200"
                            : order.status === "PROCESSING"
                              ? "bg-indigo-500/20 text-indigo-200"
                              : "bg-rose-500/20 text-rose-200"
                      }`}
                    >
                      {order.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{formatDate(order.createdAt)}</td>
                </tr>
              ))}
              {metrics.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">
                    No orders recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

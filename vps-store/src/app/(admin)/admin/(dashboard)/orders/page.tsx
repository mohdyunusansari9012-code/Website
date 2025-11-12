import { prisma } from "@/lib/prisma";
import { OrdersTable } from "./orders-table";

export const metadata = {
  title: "Orders | OrbitCloud Admin",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      plan: true,
    },
  });

  const serialised = orders.map((order) => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    notes: order.notes ?? {},
  }));

  return (
    <div className="space-y-8 text-slate-100">
      <div>
        <h1 className="text-3xl font-bold text-white">Orders</h1>
        <p className="mt-2 text-sm text-slate-400">
          Monitor payment status, trigger manual provisioning, and annotate accounts.
        </p>
      </div>
      <OrdersTable orders={serialised} />
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { OrderStatus } from "@prisma/client";
import { formatDate, formatINRFromRupees } from "@/lib/format";

type OrderWithPlan = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string | null;
  billingCycle: "MONTHLY" | "YEARLY";
  amount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  plan: {
    id: string;
    name: string;
    slug: string;
  };
  notes: Record<string, unknown>;
};

const statusOptions: OrderStatus[] = ["PENDING", "PROCESSING", "PAID", "FAILED"];

type OrdersTableProps = {
  orders: OrderWithPlan[];
};

export function OrdersTable({ orders: initialOrders }: OrdersTableProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        term.length === 0 ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerEmail.toLowerCase().includes(term) ||
        order.plan.name.toLowerCase().includes(term) ||
        (order.razorpayOrderId ?? "").toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchTerm]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus, notes?: string) => {
    setIsUpdating(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          notes: notes?.trim() ? notes.trim() : undefined,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to update order");
      }

      setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, ...payload.data } : order)));
    } catch (updateError) {
      console.error(updateError);
      setError(updateError instanceof Error ? updateError.message : "Unable to update order.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">Status</label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as "ALL" | OrderStatus)}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 outline-none transition hover:border-white/30"
          >
            <option value="ALL">All</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by customer, email, plan, or Razorpay order id..."
            className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
          />
        </div>
        <div className="text-xs text-slate-400">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-white/10">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Razorpay</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="bg-transparent transition hover:bg-white/5">
                <td className="px-4 py-4 align-top">
                  <div className="font-semibold text-white">{order.customerName}</div>
                  <div className="text-xs text-slate-400">{order.customerEmail}</div>
                  <div className="text-xs text-slate-500">{order.customerPhone}</div>
                </td>
                <td className="px-4 py-4 align-top">
                  <div className="font-semibold text-white">{order.plan.name}</div>
                  <div className="text-xs text-slate-400">
                    {order.billingCycle === "MONTHLY" ? "Monthly" : "Yearly"}
                  </div>
                </td>
                <td className="px-4 py-4 align-top">{formatINRFromRupees(order.amount)}</td>
                <td className="px-4 py-4 align-top">
                  <select
                    value={order.status}
                    onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)}
                    className="rounded-full border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 outline-none transition hover:border-white/30"
                    disabled={isUpdating}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 align-top text-xs text-slate-400">
                  <div>{order.razorpayOrderId ?? "—"}</div>
                  <div className="text-slate-500">{order.razorpayPaymentId ?? ""}</div>
                </td>
                <td className="px-4 py-4 align-top">
                  <NotesEditor order={order} onSave={updateOrderStatus} disabled={isUpdating} />
                </td>
                <td className="px-4 py-4 align-top text-xs text-slate-400">{formatDate(order.createdAt)}</td>
              </tr>
            ))}
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-slate-400">
                  No orders found for the selected filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type NotesEditorProps = {
  order: OrderWithPlan;
  onSave: (id: string, status: OrderStatus, notes?: string) => Promise<void>;
  disabled: boolean;
};

function NotesEditor({ order, onSave, disabled }: NotesEditorProps) {
  const [note, setNote] = useState(() => {
    const manualNote = typeof order.notes?.manual === "string" ? order.notes.manual : "";
    return manualNote;
  });
  const [isDirty, setIsDirty] = useState(false);

  const handleBlur = () => {
    if (!isDirty) return;
    onSave(order.id, order.status, note);
    setIsDirty(false);
  };

  return (
    <textarea
      rows={3}
      value={note}
      onChange={(event) => {
        setNote(event.target.value);
        setIsDirty(true);
      }}
      onBlur={handleBlur}
      placeholder="Internal notes..."
      disabled={disabled}
      className="min-w-[220px] rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white outline-none transition focus:border-white/40 focus:bg-white/10 disabled:cursor-not-allowed"
    />
  );
}

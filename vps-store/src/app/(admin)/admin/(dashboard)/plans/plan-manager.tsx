"use client";

import { useState } from "react";
import type { Plan } from "@prisma/client";
import { formatINRFromRupees } from "@/lib/format";

type EditablePlan = Plan & { features: string[] };

type PlanManagerProps = {
  plans: EditablePlan[];
};

type PlanFormState = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  cpuCores: number;
  memoryGB: number;
  storageGB: number;
  bandwidthTB: number;
  priceMonthly: number;
  priceYearly: number;
  isActive: boolean;
  features: string;
};

const emptyPlan: PlanFormState = {
  name: "",
  slug: "",
  description: "",
  cpuCores: 2,
  memoryGB: 4,
  storageGB: 80,
  bandwidthTB: 2,
  priceMonthly: 999,
  priceYearly: 9990,
  isActive: true,
  features: "Dedicated IPv4\nSnapshots included\n24x7 support",
};

export function PlanManager({ plans: initialPlans }: PlanManagerProps) {
  const [plans, setPlans] = useState<EditablePlan[]>(initialPlans);
  const [formState, setFormState] = useState<PlanFormState>(emptyPlan);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setFormState(emptyPlan);
    setError(null);
  };

  const handleEdit = (plan: EditablePlan) => {
    setFormState({
      id: plan.id,
      name: plan.name,
      slug: plan.slug,
      description: plan.description,
      cpuCores: plan.cpuCores,
      memoryGB: plan.memoryGB,
      storageGB: plan.storageGB,
      bandwidthTB: plan.bandwidthTB,
      priceMonthly: plan.priceMonthly,
      priceYearly: plan.priceYearly,
      isActive: plan.isActive,
      features: plan.features.join("\n"),
    });
  };

  const handleDelete = async (planId: string) => {
    if (!confirm("Delete this plan? This cannot be undone.")) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/plans/${planId}`, {
        method: "DELETE",
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to delete plan");
      }

      setPlans((prev) => prev.filter((plan) => plan.id !== planId));
      if (formState.id === planId) {
        resetForm();
      }
    } catch (deleteError) {
      console.error(deleteError);
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete plan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const payload = {
        name: formState.name.trim(),
        slug: formState.slug.trim(),
        description: formState.description.trim(),
        cpuCores: Number(formState.cpuCores),
        memoryGB: Number(formState.memoryGB),
        storageGB: Number(formState.storageGB),
        bandwidthTB: Number(formState.bandwidthTB),
        priceMonthly: Number(formState.priceMonthly),
        priceYearly: Number(formState.priceYearly),
        isActive: formState.isActive,
        features: formState.features
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const isEditing = Boolean(formState.id);
      const endpoint = isEditing ? `/api/admin/plans/${formState.id}` : "/api/admin/plans";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to save plan");
      }

      const savedPlan: EditablePlan = {
        ...data.data,
        features: Array.isArray(data.data.features) ? data.data.features : [],
      };

      setPlans((prev) => {
        if (isEditing) {
          return prev.map((plan) => (plan.id === savedPlan.id ? savedPlan : plan));
        }
        return [savedPlan, ...prev];
      });

      if (!isEditing) {
        resetForm();
      }
    } catch (submitError) {
      console.error(submitError);
      setError(submitError instanceof Error ? submitError.message : "Unable to save plan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,_0.7fr),minmax(0,_1.3fr)]">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {formState.id ? "Edit plan" : "Create new plan"}
          </h2>
          {formState.id ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-300 underline-offset-4 hover:text-white hover:underline"
            >
              Create new
            </button>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Slugs must be unique. Toggle availability to hide plans from the website without deleting them.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Name</label>
              <input
                type="text"
                value={formState.name}
                onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                placeholder="Starter VPS"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Slug</label>
              <input
                type="text"
                value={formState.slug}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, slug: event.target.value.toLowerCase() }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                placeholder="starter-vps"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Description</label>
            <textarea
              rows={3}
              value={formState.description}
              onChange={(event) => setFormState((prev) => ({ ...prev, description: event.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
              placeholder="Perfect for staging, dev, and small production workloads."
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">vCPU</label>
              <input
                type="number"
                min={1}
                value={formState.cpuCores}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, cpuCores: Number(event.target.value) }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Memory (GB)</label>
              <input
                type="number"
                min={1}
                value={formState.memoryGB}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, memoryGB: Number(event.target.value) }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Storage (GB)</label>
              <input
                type="number"
                min={50}
                value={formState.storageGB}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, storageGB: Number(event.target.value) }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Bandwidth (TB)</label>
              <input
                type="number"
                min={1}
                step={0.5}
                value={formState.bandwidthTB}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, bandwidthTB: Number(event.target.value) }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Monthly price (₹)</label>
              <input
                type="number"
                min={100}
                value={formState.priceMonthly}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, priceMonthly: Number(event.target.value) }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">Yearly price (₹)</label>
              <input
                type="number"
                min={1000}
                value={formState.priceYearly}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, priceYearly: Number(event.target.value) }))
                }
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Features (one per line)
            </label>
            <textarea
              rows={4}
              value={formState.features}
              onChange={(event) => setFormState((prev) => ({ ...prev, features: event.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={formState.isActive}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, isActive: event.target.checked }))
                }
                className="h-4 w-4 rounded border border-white/20 bg-transparent text-indigo-500 focus:ring-0"
              />
              Active on website
            </label>
            <div className="text-xs text-slate-400">
              {formState.id ? "Updating existing plan" : "New plan will be live instantly"}
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-indigo-400/70"
          >
            {isLoading ? "Saving..." : formState.id ? "Save changes" : "Create plan"}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {plans.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-sm text-slate-300">
            No plans configured yet.
          </div>
        ) : null}
        {plans.map((plan) => (
          <div key={plan.id} className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400">/{plan.slug}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  plan.isActive ? "bg-emerald-500/20 text-emerald-200" : "bg-slate-500/20 text-slate-200"
                }`}
              >
                {plan.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-300">{plan.description}</p>
            <div className="mt-4 grid gap-3 text-sm text-slate-200 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-slate-400">vCPU</div>
                <div className="text-base font-semibold text-white">{plan.cpuCores}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-slate-400">Memory</div>
                <div className="text-base font-semibold text-white">{plan.memoryGB} GB</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-slate-400">Storage</div>
                <div className="text-base font-semibold text-white">{plan.storageGB} GB</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-slate-400">Bandwidth</div>
                <div className="text-base font-semibold text-white">{plan.bandwidthTB} TB</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="rounded-full bg-white/10 px-3 py-1">
                {formatINRFromRupees(plan.priceMonthly)} / month
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-100">
                {formatINRFromRupees(plan.priceYearly)} / year
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <button
                type="button"
                onClick={() => handleEdit(plan)}
                className="rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(plan.id)}
                className="rounded-full border border-rose-400/40 px-4 py-2 font-semibold text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/10"
                disabled={isLoading}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

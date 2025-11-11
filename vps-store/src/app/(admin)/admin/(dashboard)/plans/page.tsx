import { prisma } from "@/lib/prisma";
import { PlanManager } from "./plan-manager";

export const metadata = {
  title: "Manage Plans | OrbitCloud Admin",
};

export default async function AdminPlansPage() {
  const plans = await prisma.plan.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serialisedPlans = plans.map((plan) => ({
    ...plan,
    features: Array.isArray(plan.features) ? (plan.features as string[]) : [],
  }));

  return (
    <div className="space-y-8 text-slate-100">
      <div>
        <h1 className="text-3xl font-bold text-white">VPS plans</h1>
        <p className="mt-2 text-sm text-slate-400">
          Create, update, or pause plans. Changes reflect instantly on the marketing site and checkout.
        </p>
      </div>
      <PlanManager plans={serialisedPlans} />
    </div>
  );
}

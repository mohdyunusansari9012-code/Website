import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = {
  title: "Checkout | OrbitCloud VPS",
  description: "Pay via UPI and instantly provision your OrbitCloud VPS instance.",
};

type CheckoutPageProps = {
  searchParams?: {
    plan?: string;
  };
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { priceMonthly: "asc" },
  });

  const normalisedPlans = plans.map((plan) => ({
    ...plan,
    features: Array.isArray(plan.features)
      ? (plan.features as string[])
      : [],
  }));

  if (normalisedPlans.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <h1 className="text-2xl font-semibold text-white">No plans available</h1>
          <p className="mt-3 text-sm text-slate-300">
            Plans are not configured yet. Please check back later or contact support.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950/90 py-12 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <CheckoutForm plans={normalisedPlans} initialPlanSlug={searchParams?.plan} />
      </div>
    </div>
  );
}

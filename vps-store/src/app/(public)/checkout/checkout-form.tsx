"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BillingCycle } from "@prisma/client";
import type { RazorpayCheckoutOptions } from "@/types/razorpay";
import { formatINRFromRupees } from "@/lib/format";

const checkoutFormSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email("Enter a valid email"),
  customerPhone: z
    .string()
    .min(10, "Enter a valid phone number")
    .max(15, "Enter a valid phone number"),
  companyName: z.string().max(160).optional(),
  notes: z.string().max(500).optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

type PlanOption = {
  id: string;
  name: string;
  slug: string;
  description: string;
  cpuCores: number;
  memoryGB: number;
  storageGB: number;
  bandwidthTB: number;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
};

type CheckoutFormProps = {
  plans: PlanOption[];
  initialPlanSlug?: string | null;
};

async function loadRazorpayCheckout(): Promise<typeof window.Razorpay> {
  if (typeof window === "undefined") return undefined;

  if (window.Razorpay) {
    return window.Razorpay;
  }

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
    document.body.appendChild(script);
  });

  return window.Razorpay;
}

export function CheckoutForm({ plans, initialPlanSlug }: CheckoutFormProps) {
  const defaultPlan = useMemo(() => {
    if (plans.length === 0) {
      return undefined;
    }
    return plans.find((plan) => plan.slug === initialPlanSlug) ?? plans[0];
  }, [plans, initialPlanSlug]);

  const [selectedPlanSlug, setSelectedPlanSlug] = useState<string | undefined>(defaultPlan?.slug);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("MONTHLY");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const methods = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      companyName: "",
      notes: "",
    },
  });

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.slug === selectedPlanSlug),
    [plans, selectedPlanSlug],
  );

  const payableAmount = selectedPlan
    ? billingCycle === "MONTHLY"
      ? selectedPlan.priceMonthly
      : selectedPlan.priceYearly
    : 0;

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!selectedPlan) {
      setError("Please choose a VPS plan.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          planId: selectedPlan.id,
          billingCycle,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to create order");
      }

      const { data } = payload as {
        data: {
          orderId: string;
          amount: number;
          currency: string;
          razorpayOrderId: string;
          razorpayKeyId: string;
          plan: { name: string; billingCycle: BillingCycle };
        };
      };

      const RazorpayConstructor = await loadRazorpayCheckout();

      if (!RazorpayConstructor) {
        throw new Error("Unable to initialise Razorpay.");
      }

      const checkoutOptions: RazorpayCheckoutOptions = {
        key: data.razorpayKeyId,
        amount: data.amount * 100,
        currency: data.currency,
        name: "OrbitCloud VPS",
        description: `${data.plan.name} (${data.plan.billingCycle.toLowerCase()})`,
        order_id: data.razorpayOrderId,
        method: {
          upi: 1,
          card: 1,
          netbanking: 1,
          wallet: 0,
        },
        prefill: {
          name: values.customerName,
          email: values.customerEmail,
          contact: values.customerPhone,
        },
        notes: {
          customer_email: values.customerEmail,
          plan: data.plan.name,
        },
        theme: {
          color: "#4f46e5",
        },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpayOrderId: paymentResponse.razorpay_order_id,
                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                razorpaySignature: paymentResponse.razorpay_signature,
              }),
            });

            if (!verifyResponse.ok) {
              throw new Error("Failed to verify payment.");
            }

            window.location.href = `/thank-you?order=${data.orderId}`;
          } catch (verifyError) {
            console.error(verifyError);
            setError("Payment succeeded but verification failed. Contact support with your payment id.");
          }
        },
      };

      const razorpay = new RazorpayConstructor(checkoutOptions);

      razorpay.on("payment.failed", () => {
        setError("Payment failed or was cancelled. Please try again.");
      });

      razorpay.open();
    } catch (submitError) {
      console.error(submitError);
      setError(submitError instanceof Error ? submitError.message : "Unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,_1.2fr),minmax(0,_0.8fr)]">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-xl shadow-indigo-500/10">
        <h1 className="text-2xl font-semibold text-white">Complete your VPS checkout</h1>
        <p className="mt-2 text-sm text-slate-300">
          Pay via UPI, NetBanking, or cards. Servers auto-provision once payment is captured.
        </p>

        <form className="mt-8 space-y-6" onSubmit={onSubmit}>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold uppercase tracking-wide text-slate-300">
              Choose billing cycle
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {(["MONTHLY", "YEARLY"] as BillingCycle[]).map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                    billingCycle === cycle
                      ? "border-indigo-400 bg-indigo-500/20 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30 hover:bg-white/10"
                  }`}
                  onClick={() => setBillingCycle(cycle)}
                >
                  {cycle === "MONTHLY" ? "Monthly" : "Yearly (2 months free)"}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold uppercase tracking-wide text-slate-300">
              Select VPS plan
            </legend>
            <div className="grid gap-3 md:grid-cols-2">
              {plans.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  className={`rounded-2xl border px-4 py-4 text-left transition ${
                    selectedPlan?.slug === plan.slug
                      ? "border-emerald-400 bg-emerald-500/20"
                      : "border-white/10 bg-white/5 text-slate-200 hover:border-white/30 hover:bg-white/10"
                  }`}
                  onClick={() => setSelectedPlanSlug(plan.slug)}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-base font-semibold text-white">{plan.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-slate-200">
                      {plan.cpuCores} vCPU
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300">{plan.description}</p>
                  <div className="mt-4 flex items-center gap-3 text-sm text-slate-200">
                    <span>{plan.memoryGB} GB RAM</span>
                    <span className="h-1 w-1 rounded-full bg-slate-500" />
                    <span>{plan.storageGB} GB NVMe</span>
                  </div>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="customerName" className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Full name
              </label>
              <input
                id="customerName"
                type="text"
                {...methods.register("customerName")}
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                placeholder="Arjun Sharma"
              />
              {methods.formState.errors.customerName && (
                <p className="text-xs text-rose-300">{methods.formState.errors.customerName.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="customerEmail" className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Email
              </label>
              <input
                id="customerEmail"
                type="email"
                {...methods.register("customerEmail")}
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                placeholder="you@company.com"
              />
              {methods.formState.errors.customerEmail && (
                <p className="text-xs text-rose-300">{methods.formState.errors.customerEmail.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="customerPhone" className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Phone / WhatsApp
              </label>
              <input
                id="customerPhone"
                type="tel"
                {...methods.register("customerPhone")}
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                placeholder="+91 98765 43210"
              />
              {methods.formState.errors.customerPhone && (
                <p className="text-xs text-rose-300">{methods.formState.errors.customerPhone.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="companyName" className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Company (optional)
              </label>
              <input
                id="companyName"
                type="text"
                {...methods.register("companyName")}
                className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
                placeholder="Orbit Cloud Pvt. Ltd."
              />
              {methods.formState.errors.companyName && (
                <p className="text-xs text-rose-300">{methods.formState.errors.companyName.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Notes for provisioning team
            </label>
            <textarea
              id="notes"
              rows={3}
              {...methods.register("notes")}
              className="w-full rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/10"
              placeholder="Preferred OS, control panel, or migration details."
            />
            {methods.formState.errors.notes && (
              <p className="text-xs text-rose-300">{methods.formState.errors.notes.message}</p>
            )}
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting || !selectedPlan}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-indigo-500/60"
          >
            {isSubmitting ? "Processing..." : "Pay securely via UPI"}
          </button>
        </form>

        <p className="mt-6 text-xs text-slate-400">
          By completing the payment you accept OrbitCloud&apos;s Master Service Agreement, Fair Usage Policy,
          and SLA terms. GST compliant invoices are emailed instantly.
        </p>
      </div>

      <aside className="space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white">Order summary</h2>
          <p className="mt-2 text-sm text-slate-300">
            Billing cycle:{" "}
            <span className="font-semibold text-white">
              {billingCycle === "MONTHLY" ? "Monthly" : "Yearly (best value)"}
            </span>
          </p>
          <div className="mt-4 space-y-2 text-sm text-slate-200">
            <div className="flex justify-between">
              <span>Plan</span>
              <span className="font-semibold">{selectedPlan?.name ?? "Select a plan"}</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold">{formatINRFromRupees(payableAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>GST (18%)</span>
              <span>{formatINRFromRupees(payableAmount * 0.18)}</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold text-white">
              <span>Total payable</span>
              <span>{formatINRFromRupees(payableAmount * 1.18)}</span>
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
            <p>
              UPI autopay supported for recurring billing. You can also switch to bank transfers or corporate
              credit cards by contacting billing.
            </p>
          </div>
        </div>

        {selectedPlan ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-slate-200">
            <h3 className="text-base font-semibold text-white">Included in your plan</h3>
            <ul className="mt-4 space-y-2">
              {selectedPlan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatINRFromRupees } from "@/lib/format";
import type { Plan } from "@prisma/client";

async function getPlans(): Promise<Plan[]> {
  return prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { priceMonthly: "asc" },
  });
}

const highlights = [
  {
    title: "Instant provisioning",
    description: "Automated panel creation + SSH access as soon as UPI payment succeeds.",
  },
  {
    title: "Zero downtime migrations",
    description: "Free lift-and-shift by our SRE team with cutovers scheduled to your business hours.",
  },
  {
    title: "UPI & Cards support",
    description: "Collect payments instantly using UPI, NetBanking, cards, or setup standing instructions.",
  },
];

const steps = [
  {
    title: "Choose an optimised VPS plan",
    description: "Pick a plan that matches your CPU / RAM requirements. Customizations available on chat.",
  },
  {
    title: "Pay securely via UPI",
    description:
      "Scan the dynamic QR or pay via UPI apps. Our Razorpay integration reconciles payments automatically.",
  },
  {
    title: "Provisioning under 120 seconds",
    description:
      "Servers launch instantly with the OS template you select. Credentials land in your inbox and WhatsApp.",
  },
  {
    title: "Manage with intuitive panel",
    description:
      "Reboots, console, backups — everything is on a single dashboard. Need help? Our engineers reply in < 8 minutes.",
  },
];

const faqs = [
  {
    question: "Do you support recurring UPI autopay?",
    answer:
      "Yes. Enable autopay from your UPI app during checkout and invoices will be debited automatically on renewal dates.",
  },
  {
    question: "Which control panels are supported?",
    answer:
      "We ship with a lightweight Orbit panel by default. You can also request cPanel, Plesk, CyberPanel, or any custom ISO.",
  },
  {
    question: "Can I upgrade or downgrade later?",
    answer:
      "Absolutely. Upgrades are instant with no reboots required. Downgrades apply from the next billing cycle.",
  },
];

export default async function PublicHomePage() {
  const plans = await getPlans();

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="pointer-events-none absolute -left-48 top-10 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl sm:h-[380px] sm:w-[380px]" />
          <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-indigo-500/20 blur-[120px]" />
        </div>
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/90">
              Direct connect UPI payments
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Lightning fast VPS hosting with automated UPI settlement.
            </h1>
            <p className="mt-6 text-lg text-slate-300">
              Accept instant UPI payments, auto-provision virtual machines, and monitor everything from a
              single dashboard. Purpose-built for Indian SaaS, agencies, and startups scaling fast.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="#plans"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white/90"
              >
                Compare plans
              </Link>
              <Link
                href="/checkout"
                className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
              >
                Deploy in 2 minutes
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>99.95% uptime SLA</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>PCI-DSS compliant billing</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Free migration assistance</span>
              </div>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/5 bg-white/5 p-6 backdrop-blur transition hover:border-white/10 hover:bg-white/10"
              >
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm text-slate-300">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="plans" className="border-y border-white/10 bg-slate-950/80 py-20 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Flexible VPS plans that scale</h2>
            <p className="mt-4 text-base text-slate-300">
              Transparent pricing with zero hidden fees. Upgrade or downgrade anytime — only pay for the
              hours you consume.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="group relative flex flex-col rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-6 shadow-2xl shadow-indigo-500/10 transition hover:-translate-y-1 hover:border-white/30 hover:shadow-indigo-500/20"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-200">
                    {plan.cpuCores} vCPU
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-400">{plan.description}</p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-sm text-slate-300">
                  <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-center">
                    <span className="block text-xs uppercase tracking-wide text-slate-400">Memory</span>
                    <span className="mt-1 block text-base font-semibold text-white">{plan.memoryGB} GB</span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-center">
                    <span className="block text-xs uppercase tracking-wide text-slate-400">Storage</span>
                    <span className="mt-1 block text-base font-semibold text-white">{plan.storageGB} GB NVMe</span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-center">
                    <span className="block text-xs uppercase tracking-wide text-slate-400">Bandwidth</span>
                    <span className="mt-1 block text-base font-semibold text-white">
                      {plan.bandwidthTB} TB
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-center">
                    <span className="block text-xs uppercase tracking-wide text-slate-400">Dedicated IP</span>
                    <span className="mt-1 block text-base font-semibold text-white">Included</span>
                  </div>
                </div>

                <div className="mt-6 space-y-2 text-sm text-slate-300">
                  <div className="flex items-baseline justify-between rounded-xl bg-white/5 px-4 py-3">
                    <span className="text-xs uppercase tracking-wide text-slate-400">Monthly</span>
                    <span className="text-lg font-semibold text-white">
                      {formatINRFromRupees(plan.priceMonthly)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-200">
                    <span className="text-xs uppercase tracking-wide">Yearly (2 months off)</span>
                    <span className="text-lg font-semibold text-white">
                      {formatINRFromRupees(plan.priceYearly)}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-300">
                  {(Array.isArray(plan.features) ? plan.features : []).map((feature: string) => (
                    <li key={feature} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/checkout?plan=${plan.slug}`}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white/90"
                >
                  Buy {plan.name}
                </Link>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center text-sm text-slate-400">
            Looking for 32 core+ dedicated compute?{" "}
            <a href="mailto:sales@orbitcloud.in" className="font-semibold text-white underline-offset-4 hover:underline">
              Talk to sales →
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="bg-slate-950 py-20 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-bold text-white sm:text-4xl">
                Infrastructure tuned for mission critical workloads
              </h2>
              <p className="mt-4 text-base text-slate-300">
                Built on top of AMD EPYC & Intel Platinum nodes with redundant NVMe storage, hardware RAID
                and multi-provider bandwidth. Every server comes with unified observability, backups, and
                firewall control baked into the panel.
              </p>
              <dl className="mt-8 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <dt className="text-sm font-semibold text-white">Full root + panel access</dt>
                  <dd className="mt-2 text-sm text-slate-300">
                    Manage via SSH, SFTP, or built-in panel with console streaming, snapshots, ISO mounting,
                    and scheduled backups.
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <dt className="text-sm font-semibold text-white">24x7 active monitoring</dt>
                  <dd className="mt-2 text-sm text-slate-300">
                    We monitor resource anomalies and latency deviations in real-time and proactively open
                    tickets within 5 minutes of any incident.
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <dt className="text-sm font-semibold text-white">Security hardened images</dt>
                  <dd className="mt-2 text-sm text-slate-300">
                    OS templates with CIS benchmarks, automatic updates, fail2ban, and WAF ready to deploy.
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <dt className="text-sm font-semibold text-white">Smart billing & GST ready invoices</dt>
                  <dd className="mt-2 text-sm text-slate-300">
                    Automated GST invoices, credit ledger, usage analytics, and integration with Tally & Zoho Books.
                  </dd>
                </div>
              </dl>
            </div>
            <div className="rounded-[32px] border border-white/10 bg-gradient-to-br from-indigo-600/40 to-violet-600/10 p-8 text-sm text-slate-200 shadow-2xl shadow-indigo-500/20">
              <h3 className="text-lg font-semibold text-white">10 minute onboarding guarantee</h3>
              <p className="mt-2 text-sm text-slate-200">
                We assign a dedicated Customer Success Engineer the moment you create an account. They guide
                migrations, security hardening, and provide architecture suggestions tailored to your workloads.
              </p>
              <ul className="mt-6 space-y-3">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Interactive installer to choose OS, region, and addons during checkout.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Pre-configured monitoring & alerts in Slack, Teams, or WhatsApp.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Option to enable managed services for database, load balancer, and security audits.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-white/10 bg-slate-950/80 py-20 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">From payment to provisioning</h2>
            <p className="mt-4 text-base text-slate-300">
              Unified UPI checkout ensures cash flow visibility while cutting manual reconciliation. Here’s
              how it works for every transaction.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/20 hover:bg-white/10"
              >
                <span className="absolute -top-3 left-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/80 text-lg font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-6 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-3 text-sm text-slate-300">{step.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-sm text-emerald-100">
            <p>
              <span className="font-semibold text-white">Already use Razorpay or Cashfree?</span> Connect your
              existing account in the admin panel. OrbitCloud will sync orders, reconcile settlements, and push
              invoices automatically to your accounting stack.
            </p>
          </div>
        </div>
      </section>

      <section id="faq" className="bg-slate-950 py-20 sm:py-24">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Frequently asked questions</h2>
            <p className="mt-4 text-base text-slate-300">
              Everything you need to know about billing, automation, and managed support.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {faqs.map((faq) => (
              <div key={faq.question} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold text-white">{faq.question}</h3>
                <p className="mt-3 text-sm text-slate-300">{faq.answer}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-slate-300">
            <p>
              Billing & compliance ready for Indian enterprises — GST invoices, reverse charge support, SOC2,
              ISO 27001 documentation, and audit logs available on request.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

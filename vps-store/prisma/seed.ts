import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const plans = [
    {
      name: "Starter VPS",
      slug: "starter-vps",
      description:
        "Perfect for small projects and staging environments with guaranteed resources and quick provisioning.",
      cpuCores: 2,
      memoryGB: 4,
      storageGB: 80,
      bandwidthTB: 2,
      priceMonthly: 899,
      priceYearly: 8990,
      features: [
        "Instant activation with automated panel access",
        "Dedicated IPv4 address included",
        "24x7 ticket and WhatsApp support",
        "Daily incremental backups",
      ],
    },
    {
      name: "Growth VPS",
      slug: "growth-vps",
      description:
        "Balanced compute and memory for production workloads that need reliable performance at scale.",
      cpuCores: 4,
      memoryGB: 8,
      storageGB: 160,
      bandwidthTB: 4,
      priceMonthly: 1899,
      priceYearly: 18990,
      features: [
        "NVMe SSD storage with RAID protection",
        "Premium bandwidth with anti-DDoS",
        "Root access with multiple OS templates",
        "Automated monitoring and alerts",
      ],
    },
    {
      name: "Power VPS",
      slug: "power-vps",
      description:
        "High frequency compute nodes tuned for mission critical APIs, gaming servers, and bursty workloads.",
      cpuCores: 8,
      memoryGB: 16,
      storageGB: 320,
      bandwidthTB: 6,
      priceMonthly: 3299,
      priceYearly: 32990,
      features: [
        "India + Global locations",
        "Dedicated support engineer",
        "Uptime SLA with credit policy",
        "Optional managed services add-on",
      ],
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: {},
      create: plan,
    });
  }

  console.log("Seeded base VPS plans.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

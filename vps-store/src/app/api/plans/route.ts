import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const plan = await prisma.plan.findUnique({
        where: { slug },
      });

      if (!plan || !plan.isActive) {
        return NextResponse.json({ error: "Plan not found." }, { status: 404 });
      }

      return NextResponse.json({ data: plan });
    }

    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { priceMonthly: "asc" },
    });

    return NextResponse.json({ data: plans });
  } catch (error) {
    console.error("Failed to fetch plans", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

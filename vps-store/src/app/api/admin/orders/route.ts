import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyAdminSessionToken } from "@/lib/auth";

function requireAdmin() {
  const token = cookies().get("admin-auth")?.value;
  const session = verifyAdminSessionToken(token);

  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  return session;
}

export async function GET(request: Request) {
  try {
    requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as OrderStatus | null;
    const planId = searchParams.get("planId");

    const orders = await prisma.order.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(planId ? { planId } : {}),
      },
      include: {
        plan: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ data: orders });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    console.error("Failed to load orders", error);
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}

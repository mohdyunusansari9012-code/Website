import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyAdminSessionToken } from "@/lib/auth";
import { updateOrderStatusSchema } from "@/lib/validators";

function requireAdmin() {
  const token = cookies().get("admin-auth")?.value;
  const session = verifyAdminSessionToken(token);

  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  return session;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    requireAdmin();
    const body = await request.json();
    const parsed = updateOrderStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten().fieldErrors },
        { status: 422 },
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.notes
          ? {
              notes: {
                ...(existing.notes ?? {}),
                manual: parsed.data.notes,
              },
            }
          : {}),
      },
      include: {
        plan: true,
      },
    });

    return NextResponse.json({ data: order });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    console.error("Failed to update order", error);
    return NextResponse.json({ error: "Unable to update order." }, { status: 500 });
  }
}
